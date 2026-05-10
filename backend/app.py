from flask import Flask, jsonify, request, make_response
from flask_cors import CORS
import mysql.connector
import os
import random
import time
import json

app = Flask(__name__)
app.config['JSON_AS_ASCII'] = False
app.config['JSONIFY_MIMETYPE'] = 'application/json; charset=utf-8'
CORS(app)

def get_db_connection():
    max_retries = 30
    retry_count = 0

    while retry_count < max_retries:
        try:
            connection = mysql.connector.connect(
                host=os.environ.get('DB_HOST', 'db'),
                port=int(os.environ.get('DB_PORT', 3306)),
                database=os.environ.get('DB_NAME', 'kanji_db'),
                user=os.environ.get('DB_USER', 'kanji_user'),
                password=os.environ.get('DB_PASSWORD', 'kanji_password'),
                charset='utf8mb4',
                use_unicode=True
            )
            return connection
        except mysql.connector.Error as err:
            retry_count += 1
            print(f"Database connection attempt {retry_count} failed: {err}")
            if retry_count < max_retries:
                time.sleep(2)
            else:
                raise

@app.route('/api/health', methods=['GET'])
def health_check():
    try:
        conn = get_db_connection()
        conn.close()
        return jsonify({'status': 'healthy'}), 200
    except Exception as e:
        return jsonify({'status': 'unhealthy', 'error': str(e)}), 500

@app.route('/api/grades', methods=['GET'])
def get_grades():
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("""
            SELECT g.id, g.grade_number, g.grade_name, COUNT(k.id) as kanji_count
            FROM grades g
            LEFT JOIN kanji k ON g.id = k.grade_id
            GROUP BY g.id, g.grade_number, g.grade_name
            ORDER BY g.grade_number
        """)

        grades = cursor.fetchall()
        cursor.close()
        conn.close()

        return jsonify(grades), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/quiz/<int:grade_id>', methods=['GET'])
def get_quiz(grade_id):
    try:
        question_count = int(request.args.get('count', 10))
        session_id = request.args.get('session_id')  # Optional session_id for tracking completed kanji

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # If session_id provided, exclude already answered kanji
        if session_id:
            cursor.execute("""
                SELECT k.id, k.kanji_character, k.meaning_en, k.meaning_ja,
                       (SELECT r2.reading FROM readings r2
                        WHERE r2.kanji_id = k.id AND r2.reading_type = 'kunyomi'
                        ORDER BY r2.id LIMIT 1) as kunyomi,
                       (SELECT r3.reading FROM readings r3
                        WHERE r3.kanji_id = k.id AND r3.reading_type = 'onyomi'
                        ORDER BY r3.id LIMIT 1) as onyomi
                FROM kanji k
                WHERE k.grade_id = %s
                  AND k.id NOT IN (
                      SELECT kanji_id FROM quiz_answers WHERE session_id = %s
                  )
                ORDER BY RAND()
                LIMIT %s
            """, (grade_id, session_id, question_count))
        else:
            # Get random kanji for the selected grade - use subqueries to get first reading by ID
            cursor.execute("""
                SELECT k.id, k.kanji_character, k.meaning_en, k.meaning_ja,
                       (SELECT r2.reading FROM readings r2
                        WHERE r2.kanji_id = k.id AND r2.reading_type = 'kunyomi'
                        ORDER BY r2.id LIMIT 1) as kunyomi,
                       (SELECT r3.reading FROM readings r3
                        WHERE r3.kanji_id = k.id AND r3.reading_type = 'onyomi'
                        ORDER BY r3.id LIMIT 1) as onyomi
                FROM kanji k
                WHERE k.grade_id = %s
                ORDER BY RAND()
                LIMIT %s
            """, (grade_id, question_count))

        correct_kanji = cursor.fetchall()

        if not correct_kanji:
            cursor.close()
            conn.close()
            return jsonify({'error': 'No kanji found for this grade'}), 404

        # Build quiz questions with multiple choice options
        quiz_questions = []

        # Collect all correct kanji IDs to exclude from wrong answers
        correct_kanji_ids = [k['id'] for k in correct_kanji]

        for correct in correct_kanji:
            # Get 3 random wrong answers from the same grade, excluding all correct answers in this quiz
            placeholders = ','.join(['%s'] * len(correct_kanji_ids))
            query = f"""
                SELECT id, kanji_character
                FROM kanji
                WHERE grade_id = %s AND id NOT IN ({placeholders})
                ORDER BY RAND()
                LIMIT 3
            """
            params = [grade_id] + correct_kanji_ids
            cursor.execute(query, params)

            wrong_answers = cursor.fetchall()

            # Combine correct and wrong answers
            options = [
                {'id': correct['id'], 'character': correct['kanji_character'], 'is_correct': True}
            ]

            for wrong in wrong_answers:
                options.append({
                    'id': wrong['id'],
                    'character': wrong['kanji_character'],
                    'is_correct': False
                })

            # Shuffle options
            random.shuffle(options)

            # Get primary kunyomi and onyomi readings (already fetched as first reading by ID)
            kunyomi_reading = correct['kunyomi'] if correct['kunyomi'] else ''
            onyomi_reading = correct['onyomi'] if correct['onyomi'] else ''

            question = {
                'kanji_id': correct['id'],
                'reading': kunyomi_reading if kunyomi_reading else correct['meaning_ja'],
                'onyomi': onyomi_reading,
                'meaning': correct['meaning_en'],
                'options': options
            }

            quiz_questions.append(question)

        cursor.close()
        conn.close()

        return jsonify({
            'grade_id': grade_id,
            'questions': quiz_questions
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/quiz/session', methods=['POST'])
def create_quiz_session():
    try:
        data = request.json
        grade_id = data.get('grade_id')

        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute("""
            INSERT INTO quiz_sessions (grade_id, total_questions)
            VALUES (%s, 0)
        """, (grade_id,))

        session_id = cursor.lastrowid
        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({'session_id': session_id}), 201

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/quiz/session/<int:session_id>/answer', methods=['POST'])
def submit_answer(session_id):
    try:
        data = request.json
        kanji_id = data.get('kanji_id')
        is_correct = data.get('is_correct')

        conn = get_db_connection()
        cursor = conn.cursor()

        # Record the answer
        cursor.execute("""
            INSERT INTO quiz_answers (session_id, kanji_id, is_correct)
            VALUES (%s, %s, %s)
        """, (session_id, kanji_id, is_correct))

        # Update session score and question count
        if is_correct:
            cursor.execute("""
                UPDATE quiz_sessions
                SET score = score + 1, total_questions = total_questions + 1
                WHERE id = %s
            """, (session_id,))
        else:
            cursor.execute("""
                UPDATE quiz_sessions
                SET total_questions = total_questions + 1
                WHERE id = %s
            """, (session_id,))

        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({'success': True}), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/quiz/session/<int:session_id>/complete', methods=['POST'])
def complete_session(session_id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # Get session info and grade
        cursor.execute("""
            SELECT score, total_questions, grade_id
            FROM quiz_sessions
            WHERE id = %s
        """, (session_id,))

        result = cursor.fetchone()

        if not result:
            cursor.close()
            conn.close()
            return jsonify({'error': 'Session not found'}), 404

        score = result['score']
        total_questions = result['total_questions']
        grade_id = result['grade_id']

        # Calculate percentage
        percentage = (score / total_questions * 100) if total_questions > 0 else 0

        # Get total kanji count for this grade
        cursor.execute("""
            SELECT COUNT(*) as total_kanji FROM kanji WHERE grade_id = %s
        """, (grade_id,))
        total_kanji = cursor.fetchone()['total_kanji']

        # Get count of unique kanji answered in this session
        cursor.execute("""
            SELECT COUNT(DISTINCT kanji_id) as completed_kanji
            FROM quiz_answers
            WHERE session_id = %s
        """, (session_id,))
        completed_kanji = cursor.fetchone()['completed_kanji']

        # Get count of remaining kanji
        cursor.execute("""
            SELECT COUNT(*) as remaining_kanji
            FROM kanji k
            WHERE k.grade_id = %s
              AND k.id NOT IN (
                  SELECT kanji_id FROM quiz_answers WHERE session_id = %s
              )
        """, (grade_id, session_id))
        remaining_kanji = cursor.fetchone()['remaining_kanji']

        # Determine if user should advance (score >= 90%)
        should_advance = percentage >= 90 and remaining_kanji > 0
        all_completed = remaining_kanji == 0

        # Calculate cumulative scores for this session
        cursor.execute("""
            SELECT
                SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) as cumulative_score,
                COUNT(*) as cumulative_total
            FROM quiz_answers
            WHERE session_id = %s
        """, (session_id,))
        cumulative_data = cursor.fetchone()
        cumulative_score = cumulative_data['cumulative_score'] or 0
        cumulative_total = cumulative_data['cumulative_total'] or 0
        cumulative_percentage = (cumulative_score / cumulative_total * 100) if cumulative_total > 0 else 0

        # Calculate stage information
        kanji_per_stage = 10
        current_stage = min((completed_kanji // kanji_per_stage), (total_kanji // kanji_per_stage))
        total_stages = (total_kanji + kanji_per_stage - 1) // kanji_per_stage  # Ceiling division

        # Stage theme definitions (50 unique themes for all grades)
        stage_themes = [
            {'name': 'Seedling Valley', 'emoji': '🌱', 'color': '#8BC34A'},
            {'name': 'Bamboo Grove', 'emoji': '🎋', 'color': '#7CB342'},
            {'name': 'Morning Dew', 'emoji': '💧', 'color': '#4DD0E1'},
            {'name': 'Rising Sun', 'emoji': '🌅', 'color': '#FF6F00'},
            {'name': 'Butterfly Garden', 'emoji': '🦋', 'color': '#AB47BC'},
            {'name': 'Maple Forest', 'emoji': '🍁', 'color': '#D32F2F'},
            {'name': 'Crystal Cave', 'emoji': '💎', 'color': '#00BCD4'},
            {'name': 'Firefly Meadow', 'emoji': '✨', 'color': '#FFD54F'},
            {'name': 'Snow Peak', 'emoji': '🏔️', 'color': '#81D4FA'},
            {'name': 'Sakura Path', 'emoji': '🌸', 'color': '#F48FB1'},
            {'name': 'Koi Pond', 'emoji': '🐟', 'color': '#FF9800'},
            {'name': 'Mystic Forest', 'emoji': '🌲', 'color': '#388E3C'},
            {'name': 'Moon Temple', 'emoji': '🌙', 'color': '#9575CD'},
            {'name': 'Ocean Depths', 'emoji': '🌊', 'color': '#0288D1'},
            {'name': 'Phoenix Nest', 'emoji': '🔥', 'color': '#FF5722'},
            {'name': 'Lotus Lake', 'emoji': '🪷', 'color': '#EC407A'},
            {'name': 'Wind Shrine', 'emoji': '🍃', 'color': '#66BB6A'},
            {'name': 'Star Bridge', 'emoji': '⭐', 'color': '#FDD835'},
            {'name': 'Thunder Castle', 'emoji': '⚡', 'color': '#FFA726'},
            {'name': 'Jade Garden', 'emoji': '🟢', 'color': '#26A69A'},
            {'name': 'Rainbow Falls', 'emoji': '🌈', 'color': '#42A5F5'},
            {'name': 'Dragon\'s Lair', 'emoji': '🐉', 'color': '#D32F2F'},
            {'name': 'Cloud Palace', 'emoji': '☁️', 'color': '#90CAF9'},
            {'name': 'Turtle Island', 'emoji': '🐢', 'color': '#26C6DA'},
            {'name': 'Golden Pavilion', 'emoji': '🏯', 'color': '#FFB300'},
            {'name': 'Tiger Valley', 'emoji': '🐯', 'color': '#FF6F00'},
            {'name': 'Crane Harbor', 'emoji': '🦢', 'color': '#B0BEC5'},
            {'name': 'Sunset Peak', 'emoji': '🌄', 'color': '#FF7043'},
            {'name': 'Lantern Path', 'emoji': '🏮', 'color': '#EF5350'},
            {'name': 'Bamboo Temple', 'emoji': '⛩️', 'color': '#E53935'},
            {'name': 'Frost Cave', 'emoji': '❄️', 'color': '#4FC3F7'},
            {'name': 'Blossom Hill', 'emoji': '🌺', 'color': '#F06292'},
            {'name': 'Eagle Summit', 'emoji': '🦅', 'color': '#8D6E63'},
            {'name': 'Pearl Bay', 'emoji': '🦪', 'color': '#80DEEA'},
            {'name': 'Autumn Grove', 'emoji': '🍂', 'color': '#FF8A65'},
            {'name': 'Silver Waterfall', 'emoji': '💦', 'color': '#4DD0E1'},
            {'name': 'Wisdom Tower', 'emoji': '📚', 'color': '#7986CB'},
            {'name': 'Spirit Mountain', 'emoji': '⛰️', 'color': '#78909C'},
            {'name': 'Coral Reef', 'emoji': '🪸', 'color': '#FF4081'},
            {'name': 'Thunder Peak', 'emoji': '🌩️', 'color': '#5C6BC0'},
            {'name': 'Harmony Gardens', 'emoji': '🎎', 'color': '#F06292'},
            {'name': 'Zodiac Shrine', 'emoji': '🎐', 'color': '#CE93D8'},
            {'name': 'Warrior Dojo', 'emoji': '🥋', 'color': '#424242'},
            {'name': 'Zen Circle', 'emoji': '🔴', 'color': '#E91E63'},
            {'name': 'Eternal Spring', 'emoji': '🌼', 'color': '#FFEB3B'},
            {'name': 'Ninja Village', 'emoji': '🥷', 'color': '#424242'},
            {'name': 'Samurai Fort', 'emoji': '⚔️', 'color': '#616161'},
            {'name': 'Emperor\'s Palace', 'emoji': '🏰', 'color': '#9C27B0'},
            {'name': 'Divine Peak', 'emoji': '🗻', 'color': '#E3F2FD'},
            {'name': 'Master\'s Summit', 'emoji': '👑', 'color': '#FFD700'}
        ]

        # Only return the number of themes needed for this grade
        stage_themes_for_grade = stage_themes[:total_stages]

        conn.commit()
        cursor.close()
        conn.close()

        return jsonify({
            'score': score,
            'total_questions': total_questions,
            'percentage': round(percentage, 1),
            'cumulative_score': cumulative_score,
            'cumulative_total': cumulative_total,
            'cumulative_percentage': round(cumulative_percentage, 1),
            'total_kanji': total_kanji,
            'completed_kanji': completed_kanji,
            'remaining_kanji': remaining_kanji,
            'should_advance': should_advance,
            'all_completed': all_completed,
            'current_stage': current_stage,
            'total_stages': total_stages,
            'stage_themes': stage_themes_for_grade
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/kanji/<int:grade_id>', methods=['GET'])
def get_kanji_by_grade(grade_id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("""
            SELECT k.id, k.kanji_character, k.meaning_en, k.meaning_ja, k.stroke_count,
                   GROUP_CONCAT(DISTINCT CASE WHEN r.reading_type = 'kunyomi' THEN r.reading END SEPARATOR ', ') as kunyomi,
                   GROUP_CONCAT(DISTINCT CASE WHEN r.reading_type = 'onyomi' THEN r.reading END SEPARATOR ', ') as onyomi
            FROM kanji k
            LEFT JOIN readings r ON k.id = r.kanji_id
            WHERE k.grade_id = %s
            GROUP BY k.id, k.kanji_character, k.meaning_en, k.meaning_ja, k.stroke_count
            ORDER BY k.id
        """, (grade_id,))

        kanji_list = cursor.fetchall()
        cursor.close()
        conn.close()

        return jsonify(kanji_list), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)

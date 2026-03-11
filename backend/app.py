from collections import Counter
import time
from urllib.parse import urlparse

from firebase_admin import firestore
from flask import Flask, jsonify, request
from flask_cors import CORS

from firebase import db, send_push_notification

app = Flask(__name__)
CORS(app)


def now_ms():
    return int(time.time() * 1000)


def to_millis(value):
    if value is None:
        return now_ms()
    if isinstance(value, (int, float)):
        return int(value)
    if hasattr(value, 'to_millis') and callable(value.to_millis):
        return int(value.to_millis())
    if hasattr(value, 'timestamp') and callable(value.timestamp):
        return int(value.timestamp() * 1000)

    parsed = None
    try:
        parsed = int(value)
    except Exception:
        pass

    if parsed is not None:
        return parsed

    return now_ms()


def serialize_doc(doc):
    item = doc.to_dict() or {}
    for key, value in list(item.items()):
        if hasattr(value, 'timestamp') and callable(value.timestamp):
            item[key] = to_millis(value)
    item['id'] = doc.id
    return item


def get_docs_sorted(collection_name, order_field=None, descending=False):
    collection_ref = db.collection(collection_name)
    docs = []

    if order_field:
        try:
            direction = firestore.Query.DESCENDING if descending else firestore.Query.ASCENDING
            docs = list(collection_ref.order_by(order_field, direction=direction).stream())
        except Exception:
            docs = list(collection_ref.stream())
    else:
        docs = list(collection_ref.stream())

    items = [serialize_doc(doc) for doc in docs]
    if order_field:
        items.sort(key=lambda x: x.get(order_field) or 0, reverse=descending)
    return items


def validate_required_fields(data, fields):
    missing = [field for field in fields if not str(data.get(field, '')).strip()]
    return missing


def is_valid_http_url(url):
    try:
        parsed = urlparse(str(url).strip())
        return parsed.scheme in ('http', 'https') and bool(parsed.netloc)
    except Exception:
        return False


def normalize_feedback_status(status):
    allowed = {'pending', 'processed', 'token_issued'}
    if status in allowed:
        return status
    return 'pending'


def to_bool(value, default=False):
    if isinstance(value, bool):
        return value
    if isinstance(value, (int, float)):
        return bool(value)
    if isinstance(value, str):
        normalized = value.strip().lower()
        if normalized in ('1', 'true', 'yes', 'on'):
            return True
        if normalized in ('0', 'false', 'no', 'off', ''):
            return False
    return default

@app.route('/admin/stats', methods=['GET'])
def get_stats():
    try:
        news_docs = get_docs_sorted('news_posts')
        repos_docs = get_docs_sorted('github_repos')
        ai_tool_submissions = get_docs_sorted('ai_tool_submissions')

        # Calculate Top Category
        categories = [doc.get('category', 'General') for doc in news_docs]
        top_category = "None"
        if categories:
            top_category = Counter(categories).most_common(1)[0][0]

        return jsonify({
            "total_news": len(news_docs),
            "total_ads": 0,
            "total_repos": len(repos_docs),
            "pending_tool_submissions": len(
                [s for s in ai_tool_submissions if s.get('status') == 'pending']
            ),
            "top_category": top_category,
            "status": "success"
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- NEWS ENDPOINTS ---

@app.route('/admin/news', methods=['GET'])
def list_news():
    try:
        news_list = get_docs_sorted('news_posts', order_field='timestamp', descending=True)
        live_filter = str(request.args.get('live', '')).strip().lower()
        if live_filter in ('1', 'true', 'yes', 'on'):
            news_list = [item for item in news_list if bool(item.get('isLive'))]
        elif live_filter in ('0', 'false', 'no', 'off'):
            news_list = [item for item in news_list if not bool(item.get('isLive'))]
        return jsonify(news_list), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/admin/news', methods=['POST'])
def add_news():
    try:
        data = request.json or {}
        raw_images = data.get('images', [])
        if isinstance(raw_images, str):
            raw_images = [u.strip() for u in raw_images.split(',') if u.strip()]
        images = [u for u in raw_images if isinstance(u, str) and u.strip()]

        image_url = data.get('image_url', "")
        if images and not image_url:
            image_url = images[0]
        if image_url and not images:
            images = [image_url]

        new_post = {
            "title": data['title'],
            "description": data['description'],
            "content": data['content'],
            "category": data['category'],
            "image_url": image_url,
            "images": images,
            "youtube_url": data.get('youtube_url', ""),
            "author": data.get('author', "Admin"),
            "timestamp": now_ms(),
            "likesCount": 0,
            "commentsCount": 0,
            "sharesCount": 0,
            "isBreaking": to_bool(data.get('isBreaking', False)),
            "isLive": to_bool(data.get('isLive', False))
        }
        ref = db.collection('news_posts').add(new_post)

        # Trigger push notification for subscribed clients
        send_push_notification(
            topic="news_posts",
            title=new_post["title"],
            body=new_post["description"],
            data={
                "postId": ref[1].id,
                "category": new_post["category"],
                "isBreaking": str(new_post["isBreaking"]),
                "isLive": str(new_post["isLive"]),
            },
        )

        return jsonify({"id": ref[1].id, "status": "success"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/admin/news/<id>', methods=['DELETE'])
def delete_news(id):
    try:
        db.collection('news_posts').document(id).delete()
        return jsonify({"status": "success"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- AI TOOLS ENDPOINTS ---

@app.route('/admin/ai-tools', methods=['GET'])
def list_ai_tools():
    try:
        tools_list = get_docs_sorted('ai_tools', order_field='timestamp', descending=True)
        return jsonify(tools_list), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/admin/ai-tools', methods=['POST'])
def add_ai_tool():
    try:
        data = request.json
        new_tool = {
            "name": data['name'],
            "description": data['description'],
            "url": data['url'],
            "iconUrl": data.get('iconUrl', ""),
            "category": data.get('category', "General"),
            "timestamp": now_ms(),
            "source": "admin"
        }
        ref = db.collection('ai_tools').add(new_tool)
        return jsonify({"id": ref[1].id, "status": "success"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/admin/ai-tools/<id>', methods=['DELETE'])
def delete_ai_tool(id):
    try:
        db.collection('ai_tools').document(id).delete()
        return jsonify({"status": "success"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/student/ai-tool-submissions', methods=['POST'])
def submit_ai_tool():
    try:
        data = request.json or {}
        missing_fields = validate_required_fields(
            data,
            ['name', 'description', 'url', 'submittedByUserId', 'submittedByEmail']
        )
        if missing_fields:
            return jsonify({"error": f"Missing fields: {', '.join(missing_fields)}"}), 400

        if not is_valid_http_url(data.get('url')):
            return jsonify({"error": "Please provide a valid tool URL (http/https)."}), 400

        submission = {
            "name": str(data.get('name')).strip(),
            "description": str(data.get('description')).strip(),
            "url": str(data.get('url')).strip(),
            "iconUrl": str(data.get('iconUrl', '')).strip(),
            "category": str(data.get('category', 'General')).strip() or 'General',
            "submittedByUserId": str(data.get('submittedByUserId')).strip(),
            "submittedByEmail": str(data.get('submittedByEmail')).strip(),
            "submittedByName": str(data.get('submittedByName', 'Student')).strip() or 'Student',
            "status": 'pending',
            "reviewNote": '',
            "reviewedBy": '',
            "reviewedAt": None,
            "createdAt": now_ms(),
            "updatedAt": now_ms()
        }

        created = db.collection('ai_tool_submissions').add(submission)
        return jsonify({
            "id": created[1].id,
            "status": "success",
            "submissionStatus": "pending"
        }), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/student/ai-tool-submissions', methods=['GET'])
def list_student_ai_tool_submissions():
    try:
        user_id = str(request.args.get('userId', '')).strip()
        if not user_id:
            return jsonify({"error": "userId is required."}), 400

        docs = db.collection('ai_tool_submissions').where('submittedByUserId', '==', user_id).stream()
        items = [serialize_doc(doc) for doc in docs]
        items.sort(key=lambda x: x.get('createdAt') or 0, reverse=True)
        return jsonify(items), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/admin/ai-tool-submissions', methods=['GET'])
def list_ai_tool_submissions():
    try:
        status_filter = str(request.args.get('status', '')).strip().lower()
        items = get_docs_sorted('ai_tool_submissions', order_field='createdAt', descending=True)
        if status_filter:
            items = [item for item in items if str(item.get('status', '')).lower() == status_filter]
        return jsonify(items), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/admin/ai-tool-submissions/<id>/review', methods=['PATCH'])
def review_ai_tool_submission(id):
    try:
        data = request.json or {}
        action = str(data.get('action', '')).strip().lower()
        if action not in ('approve', 'reject'):
            return jsonify({"error": "action must be either 'approve' or 'reject'."}), 400

        submission_ref = db.collection('ai_tool_submissions').document(id)
        submission_snap = submission_ref.get()
        if not submission_snap.exists:
            return jsonify({"error": "Submission not found."}), 404

        submission_data = submission_snap.to_dict() or {}
        current_status = str(submission_data.get('status', 'pending')).lower()
        if current_status in ('approved', 'rejected'):
            return jsonify({"error": f"Submission already {current_status}."}), 409

        review_note = str(data.get('reviewNote', '')).strip()
        reviewer_name = str(data.get('reviewerName', 'Admin')).strip() or 'Admin'

        updates = {
            "status": 'approved' if action == 'approve' else 'rejected',
            "reviewNote": review_note,
            "reviewedBy": reviewer_name,
            "reviewedAt": now_ms(),
            "updatedAt": now_ms()
        }

        linked_tool_id = None
        if action == 'approve':
            # Avoid duplicates by URL while promoting submission to ai_tools.
            existing = list(
                db.collection('ai_tools')
                .where('url', '==', submission_data.get('url', ''))
                .limit(1)
                .stream()
            )

            if existing:
                linked_tool_id = existing[0].id
                db.collection('ai_tools').document(linked_tool_id).update({
                    "name": submission_data.get('name', ''),
                    "description": submission_data.get('description', ''),
                    "iconUrl": submission_data.get('iconUrl', ''),
                    "category": submission_data.get('category', 'General'),
                    "updatedAt": now_ms(),
                    "source": "student_submission",
                    "approvedSubmissionId": id
                })
            else:
                created = db.collection('ai_tools').add({
                    "name": submission_data.get('name', ''),
                    "description": submission_data.get('description', ''),
                    "url": submission_data.get('url', ''),
                    "iconUrl": submission_data.get('iconUrl', ''),
                    "category": submission_data.get('category', 'General'),
                    "timestamp": now_ms(),
                    "source": "student_submission",
                    "approvedSubmissionId": id,
                    "submittedByUserId": submission_data.get('submittedByUserId', ''),
                    "submittedByEmail": submission_data.get('submittedByEmail', ''),
                    "submittedByName": submission_data.get('submittedByName', ''),
                })
                linked_tool_id = created[1].id

            updates["linkedAiToolId"] = linked_tool_id

        submission_ref.update(updates)
        return jsonify({
            "status": "success",
            "submissionStatus": updates['status'],
            "linkedAiToolId": linked_tool_id
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/admin/ai-tool-submissions/<id>', methods=['DELETE'])
def delete_ai_tool_submission(id):
    try:
        db.collection('ai_tool_submissions').document(id).delete()
        return jsonify({"status": "success"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- GITHUB REPOS ENDPOINTS ---

@app.route('/admin/github-repos', methods=['GET'])
def list_github_repos():
    try:
        repos_list = get_docs_sorted('github_repos', order_field='stars', descending=True)
        return jsonify(repos_list), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/admin/github-repos', methods=['POST'])
def add_github_repo():
    try:
        data = request.json
        new_repo = {
            "name": data['name'],
            "description": data['description'],
            "url": data['url'],
            "language": data.get('language', 'Unknown'),
            "category": data.get('category', 'General'),
            "stars": int(data.get('stars', 0)),
            "timestamp": now_ms()
        }
        ref = db.collection('github_repos').add(new_repo)
        return jsonify({"id": ref[1].id, "status": "success"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/admin/github-repos/<id>', methods=['DELETE'])
def delete_github_repo(id):
    try:
        db.collection('github_repos').document(id).delete()
        return jsonify({"status": "success"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- FEEDBACK ENDPOINTS ---

@app.route('/student/feedback', methods=['POST'])
def submit_feedback():
    try:
        data = request.json or {}
        missing_fields = validate_required_fields(
            data,
            ['userId', 'userEmail', 'subject', 'message']
        )
        if missing_fields:
            return jsonify({"error": f"Missing fields: {', '.join(missing_fields)}"}), 400

        ticket = {
            "userId": str(data.get('userId')).strip(),
            "userEmail": str(data.get('userEmail')).strip(),
            "subject": str(data.get('subject')).strip(),
            "message": str(data.get('message')).strip(),
            "status": "pending",
            "timestamp": now_ms(),
            "processed_at": None,
            "token_code": None,
            "token_issued_at": None,
            "updated_at": now_ms()
        }

        created = db.collection('feedback').add(ticket)
        return jsonify({"id": created[1].id, "status": "success"}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/student/feedback/<user_id>', methods=['GET'])
def list_student_feedback(user_id):
    try:
        user_id = str(user_id).strip()
        if not user_id:
            return jsonify({"error": "user_id is required"}), 400

        docs = db.collection('feedback').where('userId', '==', user_id).stream()
        items = [serialize_doc(doc) for doc in docs]
        for ticket in items:
            ticket['status'] = normalize_feedback_status(ticket.get('status'))
            ticket['timestamp'] = to_millis(ticket.get('timestamp'))

        items.sort(key=lambda x: x.get('timestamp') or 0, reverse=True)
        return jsonify(items), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/admin/feedback', methods=['GET'])
def list_feedback():
    try:
        feedback_list = get_docs_sorted('feedback', order_field='timestamp', descending=True)
        for ticket in feedback_list:
            ticket['status'] = normalize_feedback_status(ticket.get('status'))
            ticket['timestamp'] = to_millis(ticket.get('timestamp'))
        return jsonify(feedback_list), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/admin/feedback/<id>', methods=['DELETE'])
def delete_feedback(id):
    try:
        db.collection('feedback').document(id).delete()
        return jsonify({"status": "success"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/admin/feedback/<id>/process', methods=['PATCH'])
def process_feedback(id):
    try:
        feedback_ref = db.collection('feedback').document(id)
        snap = feedback_ref.get()
        if not snap.exists:
            return jsonify({"error": "Feedback ticket not found"}), 404

        current = snap.to_dict() or {}
        next_status = 'processed'
        if current.get('status') == 'token_issued':
            next_status = 'token_issued'

        feedback_ref.update({
            "status": next_status,
            "processed_at": now_ms(),
            "updated_at": now_ms()
        })
        return jsonify({"status": "success"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- TOKEN ENDPOINTS ---

@app.route('/admin/tokens', methods=['POST'])
def create_token():
    try:
        data = request.json or {}
        ticket_id = str(data.get('id', '')).strip()
        user_email = str(data.get('userEmail', '')).strip()

        if not ticket_id or not user_email:
            return jsonify({"error": "id and userEmail are required"}), 400

        feedback_ref = db.collection('feedback').document(ticket_id)
        feedback_snap = feedback_ref.get()
        if not feedback_snap.exists:
            return jsonify({"error": "Feedback ticket not found"}), 404

        token_code = f"QIS-{int(time.time())}"
        token = {
            "ticket_id": ticket_id,
            "user_email": user_email,
            "token_code": token_code,
            "created_at": now_ms(),
            "status": "active"
        }
        db.collection('tokens').add(token)

        feedback_ref.update({
            "status": "token_issued",
            "token_code": token_code,
            "token_issued_at": now_ms(),
            "updated_at": now_ms()
        })

        return jsonify({"status": "success", "token": token['token_code']}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)

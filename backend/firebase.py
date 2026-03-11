import firebase_admin
from firebase_admin import credentials, firestore, messaging
import os

def initialize_firebase():
    """Initializes Firebase Admin SDK."""
    if not firebase_admin._apps:
        try:
            # Get the path to the current directory (where this file is located)
            current_dir = os.path.dirname(os.path.abspath(__file__))
            service_account_path = os.path.join(current_dir, "serviceAccountKey.json")
            
            cred = credentials.Certificate(service_account_path)
            firebase_admin.initialize_app(cred)
        except Exception as e:
            print(f"Error initializing Firebase with JSON: {e}")
            firebase_admin.initialize_app()
    
    return firestore.client()

def send_push_notification(topic, title, body, data=None):
    """Sends a push notification to a specific topic."""
    message = messaging.Message(
        notification=messaging.Notification(
            title=title,
            body=body,
        ),
        data=data or {},
        topic=topic,
    )
    try:
        response = messaging.send(message)
        print(f"Successfully sent message: {response}")
    except Exception as e:
        print(f"Error sending message: {e}")

db = initialize_firebase()

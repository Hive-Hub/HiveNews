from firebase import db, send_push_notification
import time
import random

# ─────────────────────────────
# CLEAR HELPERS
# ─────────────────────────────

def clear_collection(name):
    """Delete all documents in a Firestore collection."""
    docs = db.collection(name).stream()
    count = 0
    for doc in docs:
        doc.reference.delete()
        count += 1
    print(f"  ✓ Cleared {count} docs from '{name}'")

def clear_all():
    print("\n🗑️  Clearing all collections...")
    for col in ['news_posts', 'ai_tools', 'ai_tool_submissions', 'github_repos', 'feedback', 'tokens']:
        clear_collection(col)
    print("✅ All collections cleared!\n")


# ─────────────────────────────
# SEED: NEWS (20 posts)
# ─────────────────────────────

def seed_news():
    categories = ["Technology", "Education", "Sports", "Campus Life", "Placement", "Research", "Cultural", "Business", "Health", "Innovation"]
    authors = ["Admin", "Dr. Smith", "Coach Mike", "Sarah Johnson", "Tech Club", "Student Council", "QIS Press", "Research Desk"]

    titles = [
        "College Tech Fest 2026 Announced – Register Now!",
        "New AI & Robotics Lab Inaugurated in Block B",
        "Inter-College Sports Meet 2026: Results & Highlights",
        "Placement Drive: TCS, Infosys & Wipro Visiting Next Month",
        "QIS Students Develop Solar-Powered Electric Vehicle",
        "Guest Lecture on Quantum Computing This Friday",
        "Annual Cultural Day 2026: Preparations in Full Swing",
        "New Cafeteria Menu Features Healthier Options",
        "Scholarship Opportunities for Outstanding Students in 2026",
        "Research Paper on Blockchain Published by QIS Faculty",
        "Workshop on Full-Stack Web Dev for Beginners—Free Entry",
        "Basketball Tournament: QIS vs SVC Grand Final Today",
        "Green Campus Initiative: 1000 Saplings Planted This Semester",
        "Hackathon 2026: Win Prizes up to ₹1 Lakh—Register Your Team",
        "Library Extended Hours for Semester Exam Preparation",
        "Alumni Meet 2026: Networking with Industry Leaders",
        "Cybersecurity Seminar: How to Protect Your Digital Identity",
        "New Hostel Facility for International Students Now Open",
        "IEEE Student Branch Hosts Annual Paper Presentation Contest",
        "Campus Startup Incubator Accepting Applications for Batch 3",
    ]

    news_posts = []
    for i, title in enumerate(titles):
        timestamp = int(time.time() * 1000) - (i * 3_600_000 * 4)
        news_posts.append({
            "title": title,
            "description": f"Stay informed: {title.split('–')[0].strip()}. Read the full update on QISNEWS.",
            "content": (
                f"This is the full article for '{title}'. "
                "QISNEWS brings you the latest from the QIS campus. "
                "Stay connected with your college, your community, and your future. "
                "Explore more stories on the app—your Voice of the Students."
            ),
            "category": random.choice(categories),
            "image_url": f"https://picsum.photos/seed/{i + 200}/800/450",
            "author": random.choice(authors),
            "timestamp": timestamp,
            "views": random.randint(50, 2000),
            "likes": random.randint(5, 500),
            "isBreaking": i < 3,
            "likesCount": random.randint(5, 300),
            "commentsCount": random.randint(0, 60),
            "sharesCount": random.randint(0, 80),
        })

    for post in news_posts:
        db.collection("news_posts").add(post)

    # Trigger push notification for the latest post
    send_push_notification(
        topic='news_posts',
        title=f"📰 Breaking: {news_posts[0]['title'][:50]}",
        body="Tap to read the latest news from QISNEWS!"
    )

    print(f"✅ Seeded {len(news_posts)} news posts + push notification sent!")

# ─────────────────────────────
# SEED: AI TOOLS (20 tools)
# ─────────────────────────────

def seed_ai_tools():
    tools = [
        {"name": "ChatGPT",        "url": "https://chat.openai.com",         "category": "LLM",          "description": "Conversational AI by OpenAI for coding, writing, and Q&A."},
        {"name": "Gemini",         "url": "https://gemini.google.com",        "category": "LLM",          "description": "Google's most capable multimodal AI assistant."},
        {"name": "Claude",         "url": "https://claude.ai",                "category": "LLM",          "description": "Anthropic's safe, helpful AI for long documents and reasoning."},
        {"name": "Mistral",        "url": "https://mistral.ai",               "category": "LLM",          "description": "Powerful open-weight LLM for code and general tasks."},
        {"name": "Midjourney",     "url": "https://midjourney.com",           "category": "Art",          "description": "Create stunning AI-generated artwork via Discord."},
        {"name": "DALL-E 3",       "url": "https://openai.com/dall-e-3",      "category": "Art",          "description": "Image generation model by OpenAI with prompt guidance."},
        {"name": "Canva AI",       "url": "https://www.canva.com",            "category": "Design",       "description": "AI-powered design tools for presentations, posters, and more."},
        {"name": "Grammarly",      "url": "https://grammarly.com",            "category": "Writing",      "description": "AI grammar, spelling, and style checker for students."},
        {"name": "QuillBot",       "url": "https://quillbot.com",             "category": "Writing",      "description": "AI paraphrasing and summarization tool for academic writing."},
        {"name": "GitHub Copilot", "url": "https://github.com/features/copilot", "category": "Coding",   "description": "AI pair programmer that autocompletes code in your editor."},
        {"name": "Cursor",         "url": "https://cursor.com",               "category": "Coding",       "description": "AI-native code editor built on top of VS Code."},
        {"name": "Codeium",        "url": "https://codeium.com",              "category": "Coding",       "description": "Free AI code completion for 70+ languages."},
        {"name": "Perplexity AI",  "url": "https://perplexity.ai",            "category": "Search",       "description": "AI-powered answer engine with real-time web search."},
        {"name": "Gamma",          "url": "https://gamma.app",                "category": "Slides",       "description": "Create beautiful presentations from a prompt in seconds."},
        {"name": "Tome",           "url": "https://tome.app",                 "category": "Slides",       "description": "AI-native storytelling tool for decks and documents."},
        {"name": "Notion AI",      "url": "https://notion.so",                "category": "Productivity", "description": "AI writing assistant built into Notion workspaces."},
        {"name": "Otter.ai",       "url": "https://otter.ai",                 "category": "Productivity", "description": "AI meeting transcription and note-taking assistant."},
        {"name": "Hugging Face",   "url": "https://huggingface.co",           "category": "Developer",    "description": "The AI community hub for models, datasets, and demos."},
        {"name": "WolframAlpha",   "url": "https://wolframalpha.com",         "category": "Math",         "description": "Computational intelligence for math, science, and data."},
        {"name": "DeepL",          "url": "https://deepl.com",                "category": "Translation",  "description": "The world's most accurate AI translator."},
    ]
    for t in tools:
        t["iconUrl"] = ""
        t["timestamp"] = int(time.time() * 1000)
        db.collection("ai_tools").add(t)
    print(f"✅ Seeded {len(tools)} AI tools!")


# ─────────────────────────────
# SEED: GITHUB REPOS (20 repos)
# ─────────────────────────────

def seed_github_repos():
    repos = [
        {"name": "flutter-clean-architecture",  "description": "Production-ready Flutter app with Clean Architecture, Provider & Firestore.",                     "url": "https://github.com/ResoCoder/flutter-tdd-clean-architecture-course", "language": "Dart",       "category": "Mobile Dev",       "stars": 3400},
        {"name": "flutter-fire-samples",         "description": "Official FlutterFire samples for Firebase Auth, Firestore, and Storage.",                          "url": "https://github.com/firebase/flutterfire",                            "language": "Dart",       "category": "Mobile Dev",       "stars": 8200},
        {"name": "TheAlgorithms-Python",         "description": "All algorithms implemented in Python — for learning and reference.",                               "url": "https://github.com/TheAlgorithms/Python",                            "language": "Python",     "category": "DSA",              "stars": 180000},
        {"name": "LeetCode-Solutions",           "description": "Curated LeetCode problem solutions in C++, Java, and Python with explanations.",                   "url": "https://github.com/neetcode-gh/leetcode",                            "language": "Python",     "category": "DSA",              "stars": 15000},
        {"name": "system-design-primer",         "description": "Learn how to design large-scale distributed systems — with diagrams and real examples.",            "url": "https://github.com/donnemartin/system-design-primer",                "language": "Python",     "category": "Backend",          "stars": 264000},
        {"name": "javascript-algorithms",        "description": "Algorithms and data structures in JavaScript — with Big-O notations.",                             "url": "https://github.com/trekhleb/javascript-algorithms",                  "language": "JavaScript", "category": "DSA",              "stars": 180000},
        {"name": "50projects50days",             "description": "50 small but fun projects built using HTML, CSS, and JavaScript.",                                  "url": "https://github.com/bradtraversy/50projects50days",                   "language": "HTML",       "category": "Web Dev",          "stars": 26000},
        {"name": "react-admin-dashboard",        "description": "Modern React admin dashboard built with Material UI.",                                              "url": "https://github.com/ed-roh/react-admin-dashboard",                    "language": "JavaScript", "category": "Web Dev",          "stars": 4500},
        {"name": "handson-ml3",                  "description": "Hands-On Machine Learning with Scikit-Learn, Keras & TensorFlow (3rd Ed).",                        "url": "https://github.com/ageron/handson-ml3",                              "language": "Python",     "category": "Machine Learning", "stars": 27000},
        {"name": "fastapi-best-practices",       "description": "FastAPI production best practices from real-world experience.",                                     "url": "https://github.com/zhanymkanov/fastapi-best-practices",              "language": "Python",     "category": "Backend",          "stars": 8700},
        {"name": "android-architecture-samples", "description": "Official Android architecture samples using Jetpack, Kotlin and MVVM.",                             "url": "https://github.com/android/architecture-samples",                    "language": "Kotlin",     "category": "Mobile Dev",       "stars": 44000},
        {"name": "awesome-compose",              "description": "A curated list of Docker Compose samples for different tech stacks.",                               "url": "https://github.com/docker/awesome-compose",                          "language": "Shell",      "category": "DevOps",           "stars": 31000},
        {"name": "free-for-dev",                 "description": "A list of SaaS, PaaS, and IaaS offerings that have free tiers — for developers.",                  "url": "https://github.com/ripienaar/free-for-dev",                          "language": "HTML",       "category": "General",          "stars": 87000},
        {"name": "learn-python3",                "description": "Beginner-friendly Python 3 course with exercises and Jupyter notebooks.",                          "url": "https://github.com/jerry-git/learn-python3",                         "language": "Python",     "category": "Machine Learning", "stars": 5800},
        {"name": "awesome-cheatsheets",          "description": "Cheat sheets for popular languages and frameworks: Python, JS, Docker, Linux etc.",                 "url": "https://github.com/LeCoupa/awesome-cheatsheets",                     "language": "JavaScript", "category": "General",          "stars": 38000},
        {"name": "sql-interview-questions",      "description": "Top 100 SQL interview questions and answers for data analyst and backend roles.",                   "url": "https://github.com/kansiris/SQL-interview-questions",                "language": "Shell",      "category": "Database",         "stars": 2300},
        {"name": "owasp-top10",                  "description": "OWASP Top 10 web application security risks with mitigation strategies.",                          "url": "https://github.com/OWASP/OWASP-Top10",                               "language": "HTML",       "category": "Security",         "stars": 4100},
        {"name": "Bash-Snippets",                "description": "Useful bash and shell scripts for everyday Linux automation tasks.",                                 "url": "https://github.com/alexanderepstein/Bash-Snippets",                  "language": "Shell",      "category": "DevOps",           "stars": 15000},
        {"name": "awesome-python",               "description": "A curated list of awesome Python frameworks, libraries, and software.",                             "url": "https://github.com/vinta/awesome-python",                            "language": "Python",     "category": "General",          "stars": 225000},
        {"name": "flutter-ui-challenges",        "description": "A collection of UI screens and challenges built in Flutter for portfolio inspiration.",              "url": "https://github.com/lohanidamodar/flutter_ui_challenges",             "language": "Dart",       "category": "Mobile Dev",       "stars": 4600},
    ]
    for r in repos:
        r["timestamp"] = int(time.time() * 1000)
        db.collection("github_repos").add(r)
    print(f"✅ Seeded {len(repos)} GitHub repos!")


# ─────────────────────────────
# MAIN
# ─────────────────────────────

if __name__ == "__main__":
    print("🚀 QISNEWS Database Seeder")
    print("=" * 40)

    clear_all()

    print("📦 Seeding data...")
    seed_news()        # 20 posts  + FCM notification
    seed_ai_tools()    # 20 tools
    seed_github_repos()# 20 repos

    print("\n🎉 Seeding Complete! Database is fresh and ready.")

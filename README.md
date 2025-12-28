# NexStep

NexStep is a modern job & talent portal connecting job seekers, recruiters, and admins with powerful, AI-driven features.

## Features
- Job search, application, and tracking
- Recruiter job posting and applicant management
- Real-time notifications and in-app chat
- AI skill gap analysis, resume scoring, job recommendations
- Admin dashboard for moderation and analytics

## Tech Stack
- Backend: Django, Django REST Framework, Channels, Celery, S3, Postgres
- Frontend: React (Vite), TailwindCSS
- Deployment: Docker Compose

## Setup

### Local
```sh
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env  # Fill in secrets
python manage.py migrate
python manage.py runserver
npm install
npm run dev
```

### Docker
```sh
docker-compose up --build
```

## Running Tests
```sh
python manage.py test
```

## API Docs
Visit `/swagger/` after running the backend.

## Contributing
- Fork, branch, and submit PRs.
- Write tests for new features.
- Follow code style and docstring guidelines.

## License
MIT # Career-main

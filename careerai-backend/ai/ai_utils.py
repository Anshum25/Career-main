import re

def extract_skills(text):
    SKILL_KEYWORDS = ['python', 'django', 'react', 'sql', 'aws', 'docker', 'javascript', 'css', 'html']
    found = [skill for skill in SKILL_KEYWORDS if re.search(rf'\\b{skill}\\b', text, re.IGNORECASE)]
    return set(found)

def skill_gap_analysis(resume_text, job_description):
    resume_skills = extract_skills(resume_text)
    job_skills = extract_skills(job_description)
    missing = job_skills - resume_skills
    matched = resume_skills & job_skills
    return {
        'resume_skills': list(resume_skills),
        'job_skills': list(job_skills),
        'missing_skills': list(missing),
        'matched_skills': list(matched),
    } 
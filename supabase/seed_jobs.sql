-- Seed data for job requirements cache
-- Run this after creating the job_requirements_cache table

INSERT INTO job_requirements_cache (company, role, requirements, sources, fetched_at, expires_at) VALUES
('Google', 'Software Engineer', 
 '{"required_skills":["Python","Java","Data Structures","Algorithms","System Design"],"preferred_skills":["Go","Kubernetes","Cloud Computing","Machine Learning"],"certifications":["AWS Certified Cloud Practitioner","Google Cloud Professional"],"experience_level":"3-5 years"}',
 '[{"url":"https://careers.google.com/jobs/","title":"Google Careers"}]',
 NOW(), NOW() + INTERVAL '30 days'),

('Microsoft', 'Software Engineer',
 '{"required_skills":["C#",".NET","Azure","SQL","Data Structures"],"preferred_skills":["TypeScript","React","Kubernetes","DevOps"],"certifications":["Azure Developer Associate","AWS Solutions Architect"],"experience_level":"2-4 years"}',
 '[{"url":"https://careers.microsoft.com","title":"Microsoft Careers"}]',
 NOW(), NOW() + INTERVAL '30 days'),

('Meta', 'Frontend Engineer',
 '{"required_skills":["JavaScript","React","TypeScript","HTML/CSS","REST APIs"],"preferred_skills":["GraphQL","Next.js","Performance Optimization","Testing (Jest)"],"certifications":["Meta Frontend Developer (optional)"],"experience_level":"2-3 years"}',
 '[{"url":"https://www.metacareers.com","title":"Meta Careers"}]',
 NOW(), NOW() + INTERVAL '30 days'),

('Amazon', 'Backend Engineer',
 '{"required_skills":["Java","Python","AWS","Microservices","System Design"],"preferred_skills":["Kafka","Redis","Terraform","CI/CD"],"certifications":["AWS Solutions Architect Associate","AWS Developer Associate"],"experience_level":"3-5 years"}',
 '[{"url":"https://www.amazon.jobs","title":"Amazon Jobs"}]',
 NOW(), NOW() + INTERVAL '30 days'),

('Spotify', 'Data Engineer',
 '{"required_skills":["Python","SQL","Spark","ETL","Data Modeling"],"preferred_skills":["Airflow","dbt","Kafka","Cloud Data Warehouses"],"certifications":["Databricks Certified Associate","GCP Data Engineer"],"experience_level":"2-4 years"}',
 '[{"url":"https://www.lifeatspotify.com/jobs","title":"Spotify Careers"}]',
 NOW(), NOW() + INTERVAL '30 days');

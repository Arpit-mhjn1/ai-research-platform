import os
import re
from groq import Groq
from dotenv import load_dotenv

load_dotenv('backend/.env')
client = Groq(api_key=os.getenv('GROQ_API_KEY'))
prompt = \"\"\"You are an expert data visualizer. Generate ONLY valid Mermaid.js mindmap syntax for the document titled 'Indian Art'.
Start strictly with 'mindmap'. DO NOT use placeholder text.

Context from document:
Indian Art is a rich tradition. Painting includes Madhubani and Warli. Sculpture includes Stone and Bronze.\"\"\"

response = client.chat.completions.create(model='openai/gpt-oss-120b', messages=[{'role': 'user', 'content': prompt}], temperature=0.1, max_tokens=600)
generated = response.choices[0].message.content.strip()
print('RAW:')
print(generated)
print('---')

match = re.search(r'`(?:mermaid)?(.*?)`', generated, flags=re.DOTALL | re.IGNORECASE)
if match:
    generated = match.group(1).strip()
else:
    idx = generated.lower().find('mindmap')
    if idx != -1:
        generated = generated[idx:].strip()

lines = generated.split('\n')
valid_lines = []
in_mindmap = False
for line in lines:
    if line.strip().lower().startswith('mindmap'):
        in_mindmap = True
    if in_mindmap:
        valid_lines.append(line)

generated = '\n'.join(valid_lines)
print('CLEANED:')
print(generated)

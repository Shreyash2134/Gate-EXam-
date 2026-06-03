import os
from groq import Groq

# Set API key from string provided by user
GROQ_API_KEY = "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"

def list_models():
    client = Groq(api_key=GROQ_API_KEY)
    models = client.models.list()
    for m in models.data:
        print(m.id)

if __name__ == "__main__":
    list_models()

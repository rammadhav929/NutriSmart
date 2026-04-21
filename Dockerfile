# Use official lightweight Python image
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Copy requirements and install
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the code
COPY . .

# Expose the port FastAPI will run on
EXPOSE 8080

# Command to run the app (Cloud Run expects port 8080 by default)
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8080"]

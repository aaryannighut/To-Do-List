# Full-Stack To-Do List Application

A modern, clean, and interactive To-Do List application built with **React** (Frontend), **FastAPI** (Backend), and **SQLite** (Database).

## Features
- ✅ Add new tasks with titles and deadlines.
- ✅ Mark tasks as completed/pending.
- ✅ Delete tasks.
- ✅ Filter tasks (All / Completed / Pending).
- ✅ Real-time persistence using SQLite.
- ✅ Responsive and modern UI.

---

## Local Setup Instructions

### Pre-requisites
- **Python 3.8+**
- **Node.js & npm**

### 1. Backend Setup
1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the FastAPI server:
   ```bash
   python main.py
   ```
   The backend will be running at `http://localhost:8000`. You can view the API documentation at `http://localhost:8000/docs`.

### 2. Frontend Setup
1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the React development server:
   ```bash
   npm run dev
   ```
   The frontend will be running at `http://localhost:5173` (or similar).

---

## AWS Deployment Steps

### 1. Backend Deployment (AWS EC2)
1. **Launch EC2 Instance**: Use Amazon Linux 2 or Ubuntu.
2. **Security Group**: Open port `8000` for the API and `22` for SSH.
3. **SSH into EC2**: Connect using your `.pem` key.
4. **Install Python**: `sudo yum install python3` (Amazon Linux).
5. **Clone Code**: Transfer your `backend` folder to the instance.
6. **Install Requirements**: `pip3 install -r requirements.txt`.
7. **Run Server**: Use `nohup` or `screen` to keep it running:
   ```bash
   nohup uvicorn main:app --host 0.0.0.0 --port 8000 &
   ```

### 2. Frontend Deployment (AWS S3)
1. **Update API URL**: Change `API_BASE_URL` in `App.jsx` to your EC2 instance's **Public IP** or Domain (e.g., `http://your-ec2-ip:8000`).
2. **Build Project**: Run `npm run build` in the `frontend` folder. This creates a `dist` folder.
3. **AWS S3 Bucket**:
   - Create a bucket and enable **Static Website Hosting**.
   - Set **Public Access** to allowed.
   - Upload all files from the `dist` folder to the bucket.
4. **Bucket Policy**: Add a policy to allow public read access:
   ```json
   {
       "Version": "2012-10-17",
       "Statement": [
           {
               "Sid": "PublicReadGetObject",
               "Effect": "Allow",
               "Principal": "*",
               "Action": "s3:GetObject",
               "Resource": "arn:aws:s3:::your-bucket-name/*"
           }
       ]
   }
   ```
5. **Access App**: Use the S3 Website Endpoint URL provided by AWS.

---

## Project Structure
- `backend/`: FastAPI logic, requirements, and SQLite database.
- `frontend/`: React components, hooks, and modern CSS.
- `README.md`: Documentation and setup guides.

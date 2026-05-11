# FitTrack 🏋️‍♂️

FitTrack is a lightweight, full-stack web application designed for personal fitness and nutrition tracking. It allows users to log their daily meals, monitor macronutrient intake against set goals, and track body weight and body fat percentage over time.

## 🚀 Features

- **Meal Logger:** Easily add, edit, or delete meals with detailed nutritional information (Calories, Protein, Carbs, Fats).
- **Macro Dashboard:** Real-time visualization of daily totals compared to nutritional goals using interactive progress bars.
- **Progress Tracker:** Log body metrics (Weight and Body Fat %) and add personal notes to monitor your fitness journey.
- **Dynamic Filtering:** View meal history and macro summaries for specific dates.
- **Responsive Design:** Optimized for both desktop and mobile use with a modern, dark-themed UI.

## 🛠 Tech Stack

- **Frontend:** Vanilla HTML5, CSS3 (Modern Flexbox/Grid), and JavaScript (ES6+).
- **Backend:** PHP 8.x (RESTful API architecture).
- **Database:** MySQL / MariaDB.
- **Security:** Implements PDO Prepared Statements to prevent SQL injection.

## 📋 Prerequisites

- A web server (Apache/Nginx) with PHP 7.4 or higher installed.
- MySQL/MariaDB database server.
- [XAMPP](https://www.apachefriends.org/), [WAMP](https://www.wampserver.com/en/), or [Laragon](https://laragon.org/) (Recommended for local development).

## 🔧 Installation & Setup

1.  **Clone the Project:**
    Download or clone the project files into your web server's root directory (e.g., `htdocs` or `www`).

2.  **Database Setup:**
    - Open your database management tool (like phpMyAdmin).
    - Create a new database named `fittrack`.
    - Import the provided `database.sql` file to create the necessary tables and sample data.

3.  **Configure Backend:**
    - Open `api.php`.
    - Update the database connection variables if your local settings differ:
      ```php
      $host = "localhost";
      $db   = "fittrack";
      $user = "root";
      $pass = "";
      ```

4.  **Run the App:**
    - Start your Apache and MySQL modules.
    - Navigate to `http://localhost/your-project-folder/index.html` in your browser.

## 📁 Project Structure

- `index.html`: The main user interface and tab navigation.
- `style.css`: Modern dark-theme styling and responsive layout.
- `script.js`: Frontend logic, API communication (Fetch API), and UI updates.
- `api.php`: The central REST API handling all CRUD operations.
- `database.sql`: Database schema and initial data.

## 🤝 Contribution

This project was developed as part of a University Computer Science assignment. Feel free to fork the repository and add your own features, such as user authentication or chart-based progress visualization!

/* global use, db */
// MongoDB Playground
// Use Ctrl+Space inside a snippet or a string literal to trigger completions.

const database = 'PortalDB';
const collection = 'HammadCollection';

// Create a new database.
use(database);

// Create a new collection.
/*db.createCollection(collection);

// The prototype form to create a collection:
 db.createCollection( <collection name>, {
    validator: {
        $jsonSchema: {  
  {
    "about": {
        "name": "Muhammad Hammad Asif",
        "title": "Full-Stack & Mobile Developer",
        "university": "Qarshi University",
        "semester": 5,
        "experience": "Currently, I am pursuing my 5th semester in Computer Science at Qarshi University, building a strong foundation in software development. Additionally, I have gained one year of practical experience at Arktech Solution Software House, where I contributed to various projects utilizing languages such as Java, C#, C++, Kotlin, and JavaScript. These projects included mobile and web applications, enhancing my skills in real-world software solutions.",
        "email": "hammad.asif.dev@example.com",
        "linkedin": "https://linkedin.com/in/your-profile",
        "github": "https://github.com/your-username"
    },
    "skills": [
        {
            "category": "Programming Languages",
            "items": [
                { "name": "Java", "iconUrl": "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg" },
                { "name": "C#", "iconUrl": "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/csharp/csharp-original.svg" },
                { "name": "C++", "iconUrl": "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg" },
                { "name": "Kotlin", "iconUrl": "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/kotlin/kotlin-original.svg" },
                { "name": "JavaScript", "iconUrl": "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg" }
            ]
        },
        {
            "category": "Frameworks",
            "items": [
                { "name": ".NET MAUI", "iconUrl": "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/dotnetcore/dotnetcore-original.svg" },
                { "name": "Android SDK", "iconUrl": "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/android/android-original.svg" },
                { "name": "jQuery", "iconUrl": "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/jquery/jquery-original.svg" },
                { "name": "React", "iconUrl": "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg" },
                { "name": "MERN", "iconUrl": "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/express/express-original.svg" }
            ]
        },
        {
            "category": "Databases",
            "items": [
                { "name": "SQL", "iconUrl": "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg" },
                { "name": "SQLite", "iconUrl": "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/sqlite/sqlite-original.svg" },
                { "name": "Firebase", "iconUrl": "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg" },
                { "name": "MongoDB Atlas", "iconUrl": "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mongodb/mongodb-original.svg" }
            ]
        }
    ],
    "projects": [
        { "title": "MASC Calculator", "description": "A console-based scientific calculator built in Java, featuring CGPA calculations and transcript generation for university result management.", "tech": ["Java", "Console App", "OOP"] },
        { "title": "Student Attendance Management System", "description": "A UI-based Java application with admin, student, and faculty panels, designed using OOP principles for efficient attendance tracking.", "tech": ["Java", "Swing", "OOP", "UI"] },
        { "title": "FoodieO Recipe App", "description": "A .NET MAUI app with API integration for fetching trending recipes, supporting real-time searches and meal planning.", "tech": [".NET MAUI", "API", "C#", "Mobile"] },
        { "title": "Ruhaniyat App", "description": "A commercial Android app for religious content, featuring naat playback, historical moments, and Firebase-powered Surah and Hadith.", "tech": ["Android", "Kotlin", "Firebase", "API"] },
        { "title": "Gift Delivery App", "description": "A hybrid app using jQuery and JavaScript with MongoDB Atlas for storage, enabling seamless gift delivery operations.", "tech": ["jQuery", "JavaScript", "MongoDB Atlas", "Hybrid"] },
        { "title": "IT Manager", "description": "A Maven-based Java web application for file transfer and editing among clients connected to a server.", "tech": ["Java", "Maven", "Web", "File Transfer"] }
    ]
} );
)
*/

// More information on the `createCollection` command can be found at:
// https://www.mongodb.com/docs/manual/reference/method/db.createCollection/

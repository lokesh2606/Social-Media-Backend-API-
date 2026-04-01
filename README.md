# Social Media API

A backend REST API inspired by Instagram, built using Node.js, Express, and MongoDB. This project implements core social media features such as authentication, following users, liking posts, and commenting.

---

## Features

### Authentication

* User registration
* Login with JWT authentication
* Secure password handling
* Email-based verification (if implemented)
* Password reset functionality

### User Management

* Follow and unfollow users
* View followers and following lists
* Access control based on user relationships

### Posts

* Create posts with image, title, and description
* Delete posts
* View posts

### Likes

* Like and unlike posts
* Restrict liking based on follow relationship
* View users who liked a post

### Comments

* Add comments to posts
* Delete comments
* View comments with usernames

---

## Tech Stack

* Node.js
* Express.js
* MongoDB
* Mongoose
* JWT (Authentication)
* Nodemailer (for email functionality)

---

## Project Structure

```
project-root/
│
├── controllers/
├── models/
├── routes/
├── middleware/
├── config/
|── uploads/
├── .env
├── server.js
└── package.json
```

---

## Installation and Setup

1. Clone the repository

```
git clone https://github.com/YOUR_USERNAME/social-media-api.git
cd social-media-api
```

2. Install dependencies

```
npm install
```

3. Create a `.env` file in the root directory

```
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
EMAIL_USER=your_email
EMAIL_PASS=your_email_password
```

4. Start the server

```
npm run dev
```

---

## API Endpoints (Sample)

### Authentication

POST   /register
POST   /verifyEmail
POST   /login
POST   /requestPasswordChange
POST   /changePassword/:token

### User

POST   /:id/follow
GET    /followers
GET    /following

### Posts

POST   /post
GET    /post
GET    /post/:id
PATCH  /post/:id
DELETE /post/:id

### Likes

POST   /likePost/:id
GET    /getLikesofPost/:id

### Comments

POST   /:id/comment
GET    /:id/comment
DELETE /:id/comment
---

## Notes

* Most routes are protected and require a valid JWT token.
* Access to likes and comments may depend on follow relationships.
* Make sure MongoDB is running or use a cloud database such as MongoDB Atlas.

---

## Future Improvements

* Pagination for posts, likes, and comments
* Real-time notifications
* Media uploads with Cloudinary
* User profile customization
* Rate limiting and security enhancements

---

## Author

Lokesh S

---

## License

This project is for learning purposes and is not licensed for production use.

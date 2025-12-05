# Firebase Setup Guide for Chat App

## Step 1: Create Firebase Project

1. Go to https://console.firebase.google.com/
2. Click "Add project" or "Create a project"
3. Enter project name: `chat-app` (or your preferred name)
4. Disable Google Analytics (optional for this app)
5. Click "Create project"

## Step 2: Enable Firestore Database

1. In Firebase Console, go to "Build" → "Firestore Database"
2. Click "Create database"
3. Choose "Start in **test mode**" (we'll secure it later)
4. Select a Cloud Firestore location (choose closest to you)
5. Click "Enable"

## Step 3: Get Firebase Credentials

1. In Firebase Console, click the ⚙️ (gear icon) → "Project settings"
2. Go to "Service accounts" tab
3. Click "Generate new private key"
4. Click "Generate key" - a JSON file will download
5. **Keep this file safe and NEVER commit it to git!**

## Step 4: Configure Your App

Open the downloaded JSON file and find these values:

```json
{
  "project_id": "your-project-id",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n",
  "client_email": "firebase-adminsdk-xxxxx@your-project-id.iam.gserviceaccount.com"
}
```

Update your `backend/.env` file with these values:

```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project-id.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nyour-private-key-here\n-----END PRIVATE KEY-----\n"
```

**IMPORTANT:** 
- Keep the quotes around `FIREBASE_PRIVATE_KEY`
- The private key should include `\n` for line breaks
- Don't share these credentials!

## Step 5: Set Up Firestore Security Rules (Optional but Recommended)

In Firebase Console → Firestore Database → Rules, replace with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if true;
      allow write: if true;
    }
    
    // Messages collection
    match /messages/{messageId} {
      allow read: if true;
      allow write: if true;
    }
  }
}
```

Click "Publish"

## Step 6: Restart Your Backend Server

After configuring `.env`, restart your backend:

```powershell
cd backend
npm start
```

You should see:
```
✅ Connected to Firebase Firestore
✅ Server running on http://localhost:3001
```

## Firestore Collections Structure

Your app will automatically create these collections:

### `users` collection:
- Document ID: userId
- Fields:
  - userId (string)
  - name (string)
  - avatar (string)
  - status (string)
  - online (boolean)
  - lastSeen (timestamp)
  - createdAt (timestamp)

### `messages` collection:
- Document ID: messageId
- Fields:
  - messageId (string)
  - conversationId (string)
  - from (string)
  - to (string)
  - text (string)
  - image (string, optional)
  - status (string: 'sent', 'delivered', 'read')
  - read (boolean)
  - timestamp (timestamp)

## Benefits of Firebase vs MongoDB:

✅ **Free Tier:** 1GB storage, 50K reads/day, 20K writes/day  
✅ **Real-time Updates:** Built-in real-time database  
✅ **No Server Setup:** Fully managed cloud database  
✅ **Global CDN:** Fast worldwide access  
✅ **Easy Authentication:** Can add Firebase Auth later  
✅ **File Storage:** Can add Firebase Storage for images  

## Troubleshooting

**Error: "Private key must be a string"**
- Make sure FIREBASE_PRIVATE_KEY has quotes around it in .env
- Ensure the key includes the BEGIN and END markers

**Error: "Could not load default credentials"**
- Check all three Firebase variables are set in .env
- Restart the backend server after updating .env

**Error: "Permission denied"**
- Update Firestore security rules as shown in Step 5

## Next Steps (Optional Enhancements)

1. **Add Firebase Authentication** - Real user login/signup
2. **Add Firebase Storage** - Store images instead of base64
3. **Add Cloud Functions** - Server-side message processing
4. **Add FCM** - Push notifications for new messages
5. **Add Firebase Hosting** - Deploy your app for free

Your chat app is now using Google Firebase! 🎉

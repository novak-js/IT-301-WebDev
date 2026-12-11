// Firebase configuration
// Paste your HomeLab Firebase configuration here.
const firebaseConfig = {
    apiKey: "AIzaSyASGGNF6o_1g6ELI09ZZfeNMPQ-4HL2Y0Q",
    authDomain: "project2-ae94e.firebaseapp.com",
    projectId: "project2-ae94e",
    storageBucket: "project2-ae94e.firebasestorage.app",
    messagingSenderId: "21295871439",
    appId: "1:21295871439:web:9e604b83a39242961e0eba",
    measurementId: "G-598BL1729B"
};

// Connect to Firebase
firebase.initializeApp(firebaseConfig);

// Connect to Authentication and Firestore
const auth = firebase.auth();
const db = firebase.firestore();

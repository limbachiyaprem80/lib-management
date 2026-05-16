import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { 
    getFirestore, 
    collection, 
    addDoc, 
    getDocs, 
    getDoc, 
    doc, 
    updateDoc, 
    deleteDoc, 
    query, 
    where, 
    orderBy, 
    onSnapshot,
    serverTimestamp,
    Timestamp 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyCCHEc0VL9q5wPX8S-xs0-BWftBrOlX2LU",
    authDomain: "tr-lib.firebaseapp.com",
    projectId: "tr-lib",
    storageBucket: "tr-lib.firebasestorage.app",
    messagingSenderId: "757818479656",
    appId: "1:757818479656:web:10592dbbcfd31045f2511d"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export {
    db,
    collection,
    addDoc,
    getDocs,
    getDoc,
    doc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    onSnapshot,
    serverTimestamp,
    Timestamp
};

export const Collections = {
    BOOKS: 'books',
    STUDENTS: 'students',
    ISSUED_BOOKS: 'issuedBooks',
    SEARCH_HISTORY: 'searchHistory',
    USERS: 'users',
    FINES: 'fines'
};

export async function saveBook(bookData) {
    try {
        const docRef = await addDoc(collection(db, Collections.BOOKS), {
            ...bookData,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        });
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error saving book:', error);
        return { success: false, error: error.message };
    }
}

export async function getBooks(searchQuery = '', filterCategory = '') {
    try {
        let q = collection(db, Collections.BOOKS);
        if (searchQuery || filterCategory) {
            const constraints = [];
            if (searchQuery) {
                constraints.push(orderBy('title'));
            }
            if (filterCategory) {
                constraints.push(where('category', '==', filterCategory));
            }
            q = query(collection(db, Collections.BOOKS), ...constraints);
        }
        const snapshot = await getDocs(q);
        const books = [];
        snapshot.forEach(doc => {
            const data = doc.data();
            books.push({ id: doc.id, ...data });
        });
        
        if (searchQuery) {
            const lowerQuery = searchQuery.toLowerCase();
            return books.filter(book => 
                book.title.toLowerCase().includes(lowerQuery) ||
                (book.author && book.author.toLowerCase().includes(lowerQuery)) ||
                (book.isbn && book.isbn.toLowerCase().includes(lowerQuery))
            );
        }
        
        return books;
    } catch (error) {
        console.error('Error getting books:', error);
        return [];
    }
}

export async function updateBook(bookId, bookData) {
    try {
        await updateDoc(doc(db, Collections.BOOKS, bookId), {
            ...bookData,
            updatedAt: serverTimestamp()
        });
        return { success: true };
    } catch (error) {
        console.error('Error updating book:', error);
        return { success: false, error: error.message };
    }
}

export async function deleteBook(bookId) {
    try {
        await deleteDoc(doc(db, Collections.BOOKS, bookId));
        return { success: true };
    } catch (error) {
        console.error('Error deleting book:', error);
        return { success: false, error: error.message };
    }
}

export async function saveStudent(studentData) {
    try {
        const docRef = await addDoc(collection(db, Collections.STUDENTS), {
            ...studentData,
            createdAt: serverTimestamp()
        });
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error saving student:', error);
        return { success: false, error: error.message };
    }
}

export async function getStudents(searchQuery = '') {
    try {
        let q = query(collection(db, Collections.STUDENTS), orderBy('name'));
        const snapshot = await getDocs(q);
        const students = [];
        snapshot.forEach(doc => {
            students.push({ id: doc.id, ...doc.data() });
        });
        
        if (searchQuery) {
            const lowerQuery = searchQuery.toLowerCase();
            return students.filter(student => 
                student.name.toLowerCase().includes(lowerQuery) ||
                (student.rollNumber && student.rollNumber.toLowerCase().includes(lowerQuery)) ||
                (student.email && student.email.toLowerCase().includes(lowerQuery))
            );
        }
        
        return students;
    } catch (error) {
        console.error('Error getting students:', error);
        return [];
    }
}

export async function updateStudent(studentId, studentData) {
    try {
        await updateDoc(doc(db, Collections.STUDENTS, studentId), studentData);
        return { success: true };
    } catch (error) {
        console.error('Error updating student:', error);
        return { success: false, error: error.message };
    }
}

export async function deleteStudent(studentId) {
    try {
        await deleteDoc(doc(db, Collections.STUDENTS, studentId));
        return { success: true };
    } catch (error) {
        console.error('Error deleting student:', error);
        return { success: false, error: error.message };
    }
}

export async function issueBook(issueData) {
    try {
        const bookRef = doc(db, Collections.BOOKS, issueData.bookId);
        const bookSnap = await getDoc(bookRef);
        
        if (!bookSnap.exists()) {
            return { success: false, error: 'Book not found' };
        }
        
        const book = bookSnap.data();
        if (book.quantity <= 0) {
            return { success: false, error: 'Book not available' };
        }
        
        await updateDoc(bookRef, { quantity: book.quantity - 1 });
        
        const docRef = await addDoc(collection(db, Collections.ISSUED_BOOKS), {
            ...issueData,
            status: 'issued',
            fine: 0,
            createdAt: serverTimestamp()
        });
        
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error issuing book:', error);
        return { success: false, error: error.message };
    }
}

export async function returnBook(issueId, fine = 0) {
    try {
        const issueRef = doc(db, Collections.ISSUED_BOOKS, issueId);
        const issueSnap = await getDoc(issueRef);
        
        if (!issueSnap.exists()) {
            return { success: false, error: 'Issue record not found' };
        }
        
        const issueData = issueSnap.data();
        
        const bookRef = doc(db, Collections.BOOKS, issueData.bookId);
        const bookSnap = await getDoc(bookRef);
        
        if (bookSnap.exists()) {
            await updateDoc(bookRef, { quantity: bookSnap.data().quantity + 1 });
        }
        
        await updateDoc(issueRef, {
            status: 'returned',
            returnDate: serverTimestamp(),
            fine: fine
        });
        
        return { success: true };
    } catch (error) {
        console.error('Error returning book:', error);
        return { success: false, error: error.message };
    }
}

export async function getIssuedBooks(filters = {}) {
    try {
        let q = query(collection(db, Collections.ISSUED_BOOKS), orderBy('issueDate', 'desc'));
        const snapshot = await getDocs(q);
        let records = [];
        
        snapshot.forEach(doc => {
            records.push({ id: doc.id, ...doc.data() });
        });
        
        if (filters.studentId) {
            records = records.filter(r => r.studentId === filters.studentId);
        }
        if (filters.status) {
            records = records.filter(r => r.status === filters.status);
        }
        if (filters.startDate) {
            records = records.filter(r => r.issueDate && new Date(r.issueDate) >= new Date(filters.startDate));
        }
        if (filters.endDate) {
            records = records.filter(r => r.issueDate && new Date(r.issueDate) <= new Date(filters.endDate));
        }
        
        return records;
    } catch (error) {
        console.error('Error getting issued books:', error);
        return [];
    }
}

export async function saveSearchHistory(searchData) {
    try {
        await addDoc(collection(db, Collections.SEARCH_HISTORY), {
            ...searchData,
            timestamp: serverTimestamp()
        });
        return { success: true };
    } catch (error) {
        console.error('Error saving search history:', error);
        return { success: false, error: error.message };
    }
}

export async function getSearchHistory(limitCount = 10) {
    try {
        const q = query(collection(db, Collections.SEARCH_HISTORY), orderBy('timestamp', 'desc'));
        const snapshot = await getDocs(q);
        const history = [];
        snapshot.forEach(doc => {
            history.push({ id: doc.id, ...doc.data() });
        });
        return history.slice(0, limitCount);
    } catch (error) {
        console.error('Error getting search history:', error);
        return [];
    }
}

export async function getDashboardStats() {
    try {
        const [booksSnap, issuedSnap, returnedSnap] = await Promise.all([
            getDocs(collection(db, Collections.BOOKS)),
            query(collection(db, Collections.ISSUED_BOOKS), where('status', '==', 'issued')),
            query(collection(db, Collections.ISSUED_BOOKS), where('status', '==', 'returned'))
        ]);
        
        let totalFines = 0;
        const fineSnap = await getDocs(collection(db, Collections.ISSUED_BOOKS));
        fineSnap.forEach(doc => {
            const data = doc.data();
            if (data.fine) totalFines += data.fine;
        });
        
        return {
            totalBooks: booksSnap.size,
            issuedBooks: issuedSnap.size,
            returnedBooks: returnedSnap.size,
            pendingFines: totalFines
        };
    } catch (error) {
        console.error('Error getting dashboard stats:', error);
        return {
            totalBooks: 0,
            issuedBooks: 0,
            returnedBooks: 0,
            pendingFines: 0
        };
    }
}

export function calculateFine(dueDate) {
    const due = new Date(dueDate);
    const today = new Date();
    const diffTime = today - due;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays > 0) {
        return diffDays * 5;
    }
    return 0;
}

export async function authenticateUser(email, password) {
    try {
        const usersRef = collection(db, Collections.USERS);
        const q = query(usersRef, where('email', '==', email), where('password', '==', password));
        const snapshot = await getDocs(q);
        
        if (snapshot.empty) {
            return { success: false, error: 'Invalid credentials' };
        }
        
        let userData = null;
        snapshot.forEach(doc => {
            userData = { id: doc.id, ...doc.data() };
        });
        
        localStorage.setItem('currentUser', JSON.stringify(userData));
        return { success: true, user: userData };
    } catch (error) {
        console.error('Error authenticating user:', error);
        return { success: false, error: error.message };
    }
}

export async function createUser(userData) {
    try {
        const docRef = await addDoc(collection(db, Collections.USERS), {
            ...userData,
            createdAt: serverTimestamp()
        });
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Error creating user:', error);
        return { success: false, error: error.message };
    }
}

export function getCurrentUser() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

export function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}

export function checkAuth() {
    const user = getCurrentUser();
    if (!user && window.location.pathname !== '/login.html' && window.location.pathname !== '/') {
        window.location.href = 'login.html';
    }
    return user;
}

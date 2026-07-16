import {
    auth,
    db,
    storage,
    useFirebaseMock
} from './config';
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from 'firebase/auth';
import {
    collection,
    doc,
    addDoc,
    setDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    onSnapshot,
    query,
    where,
    orderBy
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { products as defaultProducts } from '../data/products';

// Pub Sub Event emitter for mock real-time syncing
class MockDB {
    listeners = {};

    constructor() {
        // Seed default products
        if (!localStorage.getItem('puredairy_products')) {
            localStorage.setItem('puredairy_products', JSON.stringify(defaultProducts));
        }
        // Seed default orders
        if (!localStorage.getItem('puredairy_orders')) {
            localStorage.setItem('puredairy_orders', JSON.stringify([]));
        }
        // Seed default users
        if (!localStorage.getItem('puredairy_users')) {
            const defaultAdmin = {
                id: 'admin-id',
                name: 'Dairy Admin',
                email: 'admin@freshdairy.com',
                role: 'admin',
                phone: '+91 98765 43210',
                address: 'Chennai, Tamil Nadu'
            };
            localStorage.setItem('puredairy_users', JSON.stringify([defaultAdmin]));
        }
    }

    notify(collectionName) {
        const list = this.getCollection(collectionName);
        if (this.listeners[collectionName]) {
            this.listeners[collectionName].forEach(cb => cb(list));
        }
    }

    subscribe(collectionName, callback) {
        if (!this.listeners[collectionName]) {
            this.listeners[collectionName] = [];
        }
        this.listeners[collectionName].push(callback);
        // Initial call
        callback(this.getCollection(collectionName));
        return () => {
            this.listeners[collectionName] = this.listeners[collectionName].filter(cb => cb !== callback);
        };
    }

    getCollection(name) {
        return JSON.parse(localStorage.getItem(`puredairy_${name}`) || '[]');
    }

    saveCollection(name, data) {
        localStorage.setItem(`puredairy_${name}`, JSON.stringify(data));
        this.notify(name);
    }
}

const mockDB = new MockDB();

// ----------------------------------------------------
// AUTH UTILITIES
// ----------------------------------------------------
export const loginUser = async (email, password) => {
    if (useFirebaseMock) {
        if (email === 'admin@freshdairy.com' || email === 'admin') {
            if (password === 'admin123') {
                const adminUser = { id: 'admin-id', name: 'Dairy Admin', email: 'admin@freshdairy.com', role: 'admin' };
                localStorage.setItem('puredairy_current_user', JSON.stringify(adminUser));
                mockDB.notify('current_user');
                return adminUser;
            }
            throw new Error('Invalid Admin Credentials');
        }

        const users = mockDB.getCollection('users');
        const user = users.find(u => u.email === email && password === 'user123'); // Simple check: password user123 for mock users
        if (user) {
            localStorage.setItem('puredairy_current_user', JSON.stringify(user));
            mockDB.notify('current_user');
            return user;
        }
        // Alternatively, let any password match if they exist
        const exactUser = users.find(u => u.email === email);
        if (exactUser) {
            localStorage.setItem('puredairy_current_user', JSON.stringify(exactUser));
            mockDB.notify('current_user');
            return exactUser;
        }

        throw new Error('User not found. Use mock credentials or registration.');
    } else {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        // Find role in Firestore
        const userSnap = await getDocs(query(collection(db, 'users'), where('email', '==', email)));
        let role = 'user';
        let details = {};
        userSnap.forEach(d => {
            details = d.data();
            role = d.data().role || 'user';
        });
        return {
            id: userCredential.user.uid,
            email: userCredential.user.email,
            role,
            ...details
        };
    }
};

export const registerUser = async (name, email, password, phone, address) => {
    const newUser = {
        name,
        email,
        phone: phone || '',
        address: address || '',
        role: 'user',
    };

    if (useFirebaseMock) {
        const users = mockDB.getCollection('users');
        if (users.find(u => u.email === email)) {
            throw new Error('User email already registered!');
        }
        const id = `user-${Date.now()}`;
        const userWithId = { id, ...newUser };
        users.push(userWithId);
        mockDB.saveCollection('users', users);
        localStorage.setItem('puredairy_current_user', JSON.stringify(userWithId));
        return userWithId;
    } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const userId = userCredential.user.uid;
        await setDoc(doc(db, 'users', userId), {
            ...newUser,
            id: userId
        });
        return { id: userId, ...newUser };
    }
};

export const logoutUser = async () => {
    if (useFirebaseMock) {
        localStorage.removeItem('puredairy_current_user');
        window.location.reload();
    } else {
        await signOut(auth);
    }
};

export const subscribeAuth = (callback) => {
    if (useFirebaseMock) {
        const checkCurrentUser = () => {
            const stored = localStorage.getItem('puredairy_current_user');
            callback(stored ? JSON.parse(stored) : null);
        };
        checkCurrentUser();

        // Listen for custom trigger resets
        const originalSetItem = localStorage.setItem;
        localStorage.setItem = function (key, val) {
            if (key === 'puredairy_current_user') {
                callback(JSON.parse(val));
            }
            originalSetItem.apply(this, arguments);
        };

        return () => { };
    } else {
        return onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                // Fetch matching metadata
                const userSnap = await getDocs(query(collection(db, 'users'), where('email', '==', firebaseUser.email)));
                let userData = { id: firebaseUser.uid, email: firebaseUser.email, role: 'user' };
                userSnap.forEach(d => {
                    userData = { ...userData, ...d.data() };
                });
                callback(userData);
            } else {
                callback(null);
            }
        });
    }
};

// ----------------------------------------------------
// PRODUCT CRUD & REALTIME
// ----------------------------------------------------
export const subscribeProducts = (callback) => {
    if (useFirebaseMock) {
        return mockDB.subscribe('products', callback);
    } else {
        const q = query(collection(db, 'products'));
        return onSnapshot(q, (snapshot) => {
            const plist = [];
            snapshot.forEach(docSnap => {
                plist.push({ id: docSnap.id, ...docSnap.data() });
            });
            callback(plist);
        });
    }
};

export const addProduct = async (product) => {
    if (useFirebaseMock) {
        const products = mockDB.getCollection('products');
        const newId = products.length > 0 ? Math.max(...products.map(p => typeof p.id === 'number' ? p.id : 0)) + 1 : 1;
        const item = { id: newId, rating: 4.5, featured: false, ...product };
        products.push(item);
        mockDB.saveCollection('products', products);
        return item;
    } else {
        const docRef = await addDoc(collection(db, 'products'), product);
        return { id: docRef.id, ...product };
    }
};

export const updateProduct = async (id, updatedFields) => {
    if (useFirebaseMock) {
        const products = mockDB.getCollection('products');
        const newList = products.map(p => String(p.id) === String(id) || p.id === id ? { ...p, ...updatedFields } : p);
        mockDB.saveCollection('products', newList);
    } else {
        const productRef = doc(db, 'products', id);
        await updateDoc(productRef, updatedFields);
    }
};

export const deleteProduct = async (id) => {
    if (useFirebaseMock) {
        const products = mockDB.getCollection('products');
        const newList = products.filter(p => String(p.id) !== String(id) && p.id !== id);
        mockDB.saveCollection('products', newList);
    } else {
        const productRef = doc(db, 'products', id);
        await deleteDoc(productRef);
    }
};

// ----------------------------------------------------
// ORDERS CRUD & REALTIME
// ----------------------------------------------------
export const subscribeOrders = (callback) => {
    if (useFirebaseMock) {
        return mockDB.subscribe('orders', callback);
    } else {
        const q = query(collection(db, 'orders'), orderBy('orderDate', 'desc'));
        return onSnapshot(q, (snapshot) => {
            const olist = [];
            snapshot.forEach(docSnap => {
                olist.push({ id: docSnap.id, _id: docSnap.id, ...docSnap.data() });
            });
            callback(olist);
        });
    }
};

export const addOrder = async (orderData) => {
    const enhancedOrder = {
        orderStatus: 'Pending',
        orderDate: new Date().toISOString(),
        ...orderData
    };

    if (useFirebaseMock) {
        const orders = mockDB.getCollection('orders');
        const newId = `order-${Date.now()}`;
        const newOrder = { id: newId, _id: newId, ...enhancedOrder };
        orders.push(newOrder);
        mockDB.saveCollection('orders', orders);

        // Automatically update stock levels on placement
        const products = mockDB.getCollection('products');
        const updatedProducts = products.map(p => {
            const orderedItem = orderData.products.find(item => String(item.id) === String(p.id) || item.name === p.name);
            if (orderedItem) {
                const nextStock = Math.max(0, p.stock - orderedItem.quantity);
                return { ...p, stock: nextStock };
            }
            return p;
        });
        mockDB.saveCollection('products', updatedProducts);

        return newOrder;
    } else {
        // Write Order
        const docRef = await addDoc(collection(db, 'orders'), enhancedOrder);

        // Subtract stock levels
        for (const item of orderData.products) {
            if (item.id) {
                const prodRef = doc(db, 'products', item.id);
                const nextStock = Math.max(0, (item.stock || 10) - item.quantity); // Fallback
                await updateDoc(prodRef, { stock: nextStock });
            }
        }
        return { id: docRef.id, _id: docRef.id, ...enhancedOrder };
    }
};

export const updateOrderStatus = async (orderId, status) => {
    if (useFirebaseMock) {
        const orders = mockDB.getCollection('orders');
        const newList = orders.map(o => o.id === orderId || o._id === orderId ? { ...o, orderStatus: status } : o);
        mockDB.saveCollection('orders', newList);
    } else {
        const orderRef = doc(db, 'orders', orderId);
        await updateDoc(orderRef, { orderStatus: status });
    }
};

export const cancelOrder = async (orderId) => {
    if (useFirebaseMock) {
        const orders = mockDB.getCollection('orders');
        // First, verify status is "Pending" before canceling
        const order = orders.find(o => o.id === orderId || o._id === orderId);
        if (!order) throw new Error('Order not found');
        if (order.orderStatus !== 'Pending') {
            throw new Error('Only pending orders can be cancelled.');
        }
        // Return stock back
        const products = mockDB.getCollection('products');
        const restoredProducts = products.map(p => {
            const orderedItem = order.products.find(item => String(item.id) === String(p.id) || item.name === p.name);
            if (orderedItem) {
                return { ...p, stock: p.stock + orderedItem.quantity };
            }
            return p;
        });
        mockDB.saveCollection('products', restoredProducts);

        const newList = orders.map(o => o.id === orderId || o._id === orderId ? { ...o, orderStatus: 'Cancelled' } : o);
        mockDB.saveCollection('orders', newList);
    } else {
        const orderRef = doc(db, 'orders', orderId);
        await updateDoc(orderRef, { orderStatus: 'Cancelled' });
    }
};

// ----------------------------------------------------
// CUSTOMERS LIST
// ----------------------------------------------------
export const subscribeCustomers = (callback) => {
    if (useFirebaseMock) {
        return mockDB.subscribe('users', (users) => {
            // Return only customer roles
            callback(users.filter(u => u.role !== 'admin'));
        });
    } else {
        const q = query(collection(db, 'users'), where('role', '==', 'user'));
        return onSnapshot(q, (snapshot) => {
            const clist = [];
            snapshot.forEach(docSnap => {
                clist.push({ id: docSnap.id, ...docSnap.data() });
            });
            callback(clist);
        });
    }
};

// ----------------------------------------------------
// IMAGE STORAGE / FILE UPLOADING
// ----------------------------------------------------
export const uploadProductImage = async (file) => {
    if (useFirebaseMock) {
        // Convert to mock file reader string or resolve a default link for display
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                resolve(reader.result); // Base64 encoding string
            };
            if (file && file.size) {
                reader.readAsDataURL(file);
            } else {
                // Fallback placeholder image
                resolve('https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=350&q=80');
            }
        });
    } else {
        const storageRef = ref(storage, `products/${Date.now()}-${file.name}`);
        await uploadBytes(storageRef, file);
        return await getDownloadURL(storageRef);
    }
};

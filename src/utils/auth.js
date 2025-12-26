export function getUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
}

export function setUser(user) {
    localStorage.setItem('user', JSON.stringify(user));
}

export function removeUser() {
    localStorage.removeItem('user');
}
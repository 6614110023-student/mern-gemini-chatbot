export async function httpRequest({ method, path, body }) {
    try {
        const options = {
            method: method.toUpperCase(),
            credentials: 'include'
        };
        if(method === 'patch' || method === 'post') {
            options.headers = { 'Content-Type': 'application/json' };
            options.body = JSON.stringify(body);
        }
        const response = await fetch(`http://localhost:5000/api${path}`, options);
        if(response.status !== 200) throw new Error('Internal Server Error');
        return await response.json();
    } catch(error) {
        console.log(error);
        return false;
    }
}
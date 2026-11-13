
const { get } = require("node:http");

async function getUsers() {
    try {

        
        const response = await fetch("https://jsonplaceholder.typicode.com/users");

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();

        console.log(data.slice(0, 5).map(user => user.phone));

    } catch (error) {
        console.log("Failed to fetch users :", error.message);
    }

}

getUsers();
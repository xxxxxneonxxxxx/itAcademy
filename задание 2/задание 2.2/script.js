let books = {
  textbook: 600,
  novel: 400,
  encyclopedia: 1000
};

let sum = 0;

for (let book in books) {
  sum += books[book];
}

console.log(sum);

function sortByAge(users) {
  users.sort((a, b) => a.age - b.age);
}

let student = { name: "Иван", age: 18 };
let student2 = { name: "Петр", age: 20 };
let student3 = { name: "Мария", age: 17 };
let arr = [student, student2, student3];

sortByAge(arr);

console.log(arr[0].name);
console.log(arr[1].name);
console.log(arr[2].name);

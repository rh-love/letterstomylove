import { importCSV } from "../../dependencies/scripts/global/globalScripts.js";

const csvInfo = await importCSV("../../dependencies/csv/poetry.csv")

let status = "default"

const contentBox = document.getElementById("contentBoxDiv")
const navBar = document.getElementById("navbar")
let html = ""
let tag = ""

tag = `<ul class="nav-links"><a id="fontButton">Change Font</a></ul>`
// tag = `<ul class="nav-links"><button type="button" id="fontButton">Change Font</button></ul>`

navBar.insertAdjacentHTML("beforeend",tag);


html = ""
for(let i = 0; i < csvInfo.length; i++) {
  const active = csvInfo[i]
  const author = active.author
  const quote = active.quote
  const date = active.date

  console.log(date)
  console.log(typeof(date))
  tag =`<div>
  <span class="content">${quote}</span>
  <span class="author">–${author}`;

  if (date === "") {
    tag += `</span></div>`
  } else {
    tag += `, ${date}</span></div>`
  }



  html += tag
}

contentBox.innerHTML = html;

document.getElementById("fontButton").addEventListener("click", function () {
  console.log("clicked")
},);
import * as sigset from "../sigset.js"

const message = sigset.signal("message")

const also = sigset.signal("message")

console.info(message === also)

message.listen((data, self) => {
    if (data === "STOP!") {
        console.warn("stopping...")
        self.abort()
    } else {
        console.info(data)
    }
})

const input = document.createElement("input")
input.type = "text"
input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        message.post(input.value)
        input.value = ""
    }
})
document.body.appendChild(input)

const people = sigset.group("people")
const people2 = sigset.group("people")

console.info(people == people2)

const box = people.join("lusaka")
const box2 = people.join(() => "scofflaw")

people.onAttach(({container, getter, value}) => {
    console.info(value + " joined")
})
people.onDetach(({container, getter, value}) => {
    console.info(value + " left")
})

console.info(people.values())

document.body.appendChild(box)
document.body.appendChild(box2)

console.info(people.values())

box.remove()

console.info(people.values())

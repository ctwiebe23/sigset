import * as signent from "../signent.js"

const message = signent.signal("message")

const also = signent.signal("message")

console.info(message === also)

message.listen((data, self) => {
    if (data === "STOP!") {
        console.info("stopping...")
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

const people = signent.group("some-group")
const people2 = signent.group("some-group")

const box = people.join(() => "lusaka")
const box2 = people.join(() => "scofflaw")

people.onAttach(({container, getter, value}) => {
    console.info(value + " joined")
})
people.onDetach(({container, getter, value}) => {
    console.info(value + " left")
})

document.body.appendChild(box)
document.body.appendChild(box2)

console.info(people.values())

box.remove()

console.info(people.values())
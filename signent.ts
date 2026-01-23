export type SignentData = any
export type SignentCallback = (data: SignentData, controller: AbortController) => undefined

type SignentSignalList = { [name: string]: SignentSignal }

const signalList: SignentSignalList = {}

class SignentSignal {
    #name: string
    #controllerOfEverything: AbortController

    constructor(name: string) {
        signalList[name] = this
        this.#name = name
        this.#controllerOfEverything = new AbortController()
    }

    get name() {
        return this.#name
    }

    abortAll() {
        this.#controllerOfEverything.abort()
    }

    post(data: SignentData){
        const event = new CustomEvent(`signent-${this.#name}`, { detail: data })
        document.dispatchEvent(event)
    }

    listen(callback: SignentCallback) {
        const controller = new AbortController()
        document.addEventListener(`signent-${this.#name}`, (event) => {
            if (event instanceof CustomEvent) {
                callback(event.detail, controller)
            }
        }, { signal: AbortSignal.any([controller.signal, this.#controllerOfEverything.signal]) })
        return controller
    }
}

export const signal = (name: string) => {
    return signalList[name] || new SignentSignal(name)
}

export type SignentGroupGetter = () => any | any
type SignentGroupList = { [key: string]: SignentGroup }

const groupList: SignentGroupList = {}

export const group = (name: string) => {
    return groupList[name] || new SignentGroup(name)
}

class SignentBox extends HTMLElement {
    #group: SignentGroup
    #getter: SignentGroupGetter

    constructor() {
        super()
    }

    init(group: SignentGroup, getter: SignentGroupGetter) {
        this.setAttribute("group", group.name)
        this.#group = group
        this.#getter = getter
    }

    connectedCallback() {
        this.#group.members.push(this.#getter)
        signal(`_enter-${this.#group.name}`).post({
            container: this,
            getter: this.#getter,
            value: this.value,
        })
    }

    disconnectedCallback() {
        const index = this.#group.members.indexOf(this.#getter)
        this.#group.members.splice(index, 1)
        signal(`_leave-${this.#group.name}`).post({
            container: this,
            getter: this.#getter,
            value: this.value,
        })
    }

    get group() {
        return this.#group.name
    }

    get value() {
        return typeof this.#getter === "function" ? this.#getter() : this.#getter
    }
}

customElements.define("signent-box", SignentBox)

class SignentGroup {
    #name: string
    #members: SignentGroupGetter[] = []

    constructor(name: string) {
        groupList[name] = this
        this.#name = name
    }

    get name() {
        return this.#name
    }

    get members() {
        return this.#members
    }

    join(getter: SignentGroupGetter, ...children: HTMLElement[]) {
        const container = new SignentBox()
        container.init(this, getter)
        container.replaceChildren(...children)
        return container
    }

    values() {
        return this.#members.map(getter => typeof getter === "function" ? getter() : getter)
    }

    onAttach(callback: SignentGroupCallback) {
        return signal(`_enter-${this.#name}`).listen(callback)
    }

    onDetach(callback: SignentGroupCallback) {
        return signal(`_leave-${this.#name}`).listen(callback)
    }
}

export type SignentGroupData = { container: SignentBox, getter: SignentGroupGetter, value: any }
type SignentGroupCallback = (data: SignentGroupData, controller: AbortController) => undefined

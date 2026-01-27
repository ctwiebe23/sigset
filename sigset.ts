/**
 * The data passed between signals.
 */
export type SigsetData = any

/**
 * The callback function used by signal listeners.
 * @prop data The data that was received.
 * @prop controller The controller that can be used to remove this event
 * listener from the DOM.
 */
export type SigsetCallback = (data: SigsetData, controller: AbortController) => undefined

type SigsetSignalList = { [name: string]: SigsetSignal }

const signalList: SigsetSignalList = {}

class SigsetSignal {
    #name: string
    #controllerOfEverything: AbortController

    constructor(name: string) {
        signalList[name] = this
        this.#name = name
        this.#controllerOfEverything = new AbortController()
    }

    /**
     * @returns The name of the signal.
     */
    get name() {
        return this.#name
    }

    /**
     * Removes all event listeners related to this signal from the DOM
     */
    abortAll() {
        this.#controllerOfEverything.abort()
    }

    /**
     * Dispatches an event.
     * @param data The data to be transmit.
     */
    post(data: SigsetData){
        const event = new CustomEvent(`sigset-${this.#name}`, { detail: data })
        document.dispatchEvent(event)
    }

    /**
     * Listens for a signal.
     * @param callback The callback to be triggered when a signal is posted.
     * @returns The controller that can be used to remove this event listener
     * from the DOM.
     */
    listen(callback: SigsetCallback) {
        const controller = new AbortController()
        document.addEventListener(`sigset-${this.#name}`, (event) => {
            if (event instanceof CustomEvent) {
                callback(event.detail, controller)
            }
        }, { signal: AbortSignal.any([controller.signal, this.#controllerOfEverything.signal]) })
        return controller
    }
}

/**
 * Creates or retrieves the signal with the given name.
 * @param name The name of the signal.
 * @returns The signal.
 */
export const signal = (name: string) => {
    return signalList[name] || new SigsetSignal(name)
}

/**
 * The value of a group member, or a getter that returns that value.
 */
export type SigsetGroupGetter = () => any | any

type SigsetGroupList = { [key: string]: SigsetGroup }

const groupList: SigsetGroupList = {}

/**
 * Creates or retrieves a group with the given name.
 * @param name The name of the group.
 * @returns The group.
 */
export const group = (name: string) => {
    return groupList[name] || new SigsetGroup(name)
}

class SigsetGroupElement extends HTMLElement {
    #group: SigsetGroup
    #getter: SigsetGroupGetter

    constructor() {
        super()
    }

    init(group: SigsetGroup, getter: SigsetGroupGetter) {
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

    connectedMoveCallback() {
        // Do nothing, just prevent the default from running.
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

customElements.define("sigset-group", SigsetGroupElement)

class SigsetGroup {
    #name: string
    #members: SigsetGroupGetter[] = []

    constructor(name: string) {
        groupList[name] = this
        this.#name = name
    }

    /**
     * @returns The name of the group.
     */
    get name() {
        return this.#name
    }

    /**
     * @note Internal use only.  You are likely looking for `values()`.
     * @returns The raw members of this group; either getters or values.
     */
    get members() {
        return this.#members
    }

    /**
     * Creates a new container element that belongs to the group.
     * @param getter The getter or value that corresponds to the new member.
     * @param children HTML elements that should be present within the
     * container.  Can also be added using `HTMLElement.addChild()` or similar.
     * @returns The container.
     */
    join(getter: SigsetGroupGetter, ...children: HTMLElement[]) {
        const container = new SigsetGroupElement()
        container.init(this, getter)
        container.replaceChildren(...children)
        return container
    }

    /**
     * Gets the values of all group member currently residing in the DOM.
     * @returns All values.
     */
    values() {
        return this.#members.map(getter => typeof getter === "function" ? getter() : getter)
    }

    /**
     * Listen for when an element of this group is added to the DOM.
     * @param callback The callback function.
     * @returns The controller that can be used to remove this event listener
     * from the DOM.
     */
    onAttach(callback: SigsetGroupCallback) {
        return signal(`_enter-${this.#name}`).listen(callback)
    }

    /**
     * Listen for when an element of this group is removed from the DOM.
     * @param callback The callback function.
     * @returns The controller that can be used to remove this event listener
     * from the DOM.
     */
    onDetach(callback: SigsetGroupCallback) {
        return signal(`_leave-${this.#name}`).listen(callback)
    }
}

/**
 * The data returned by a group attach / detach listener.
 * @prop container The Sigset container corrsponding to the member in question.
 * @prop getter The Sigset getter corrsponding to the member in question.
 * @prop container The Sigset value corrsponding to the member in question.
 */
export type SigsetGroupData = { container: SigsetGroupElement, getter: SigsetGroupGetter, value: any }

/**
 * The callback function used by group signal listeners.
 * @prop data The data that was received.
 * @prop controller The controller that can be used to remove this event
 * listener from the DOM.
 */
export type SigsetGroupCallback = (data: SigsetGroupData, controller: AbortController) => undefined

var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _SigsetSignal_name, _SigsetSignal_controllerOfEverything, _SigsetGroupElement_group, _SigsetGroupElement_getter, _SigsetGroup_name, _SigsetGroup_members;
const signalList = {};
class SigsetSignal {
    constructor(name) {
        _SigsetSignal_name.set(this, void 0);
        _SigsetSignal_controllerOfEverything.set(this, void 0);
        signalList[name] = this;
        __classPrivateFieldSet(this, _SigsetSignal_name, name, "f");
        __classPrivateFieldSet(this, _SigsetSignal_controllerOfEverything, new AbortController(), "f");
    }
    /**
     * @returns The name of the signal.
     */
    get name() {
        return __classPrivateFieldGet(this, _SigsetSignal_name, "f");
    }
    /**
     * Removes all event listeners related to this signal from the DOM
     */
    abortAll() {
        __classPrivateFieldGet(this, _SigsetSignal_controllerOfEverything, "f").abort();
    }
    /**
     * Dispatches an event.
     * @param data The data to be transmit.
     */
    post(data) {
        const event = new CustomEvent(`sigset-${__classPrivateFieldGet(this, _SigsetSignal_name, "f")}`, { detail: data });
        document.dispatchEvent(event);
    }
    /**
     * Listens for a signal.
     * @param callback The callback to be triggered when a signal is posted.
     * @returns The controller that can be used to remove this event listener
     * from the DOM.
     */
    listen(callback) {
        const controller = new AbortController();
        document.addEventListener(`sigset-${__classPrivateFieldGet(this, _SigsetSignal_name, "f")}`, (event) => {
            if (event instanceof CustomEvent) {
                callback(event.detail, controller);
            }
        }, { signal: AbortSignal.any([controller.signal, __classPrivateFieldGet(this, _SigsetSignal_controllerOfEverything, "f").signal]) });
        return controller;
    }
}
_SigsetSignal_name = new WeakMap(), _SigsetSignal_controllerOfEverything = new WeakMap();
/**
 * Creates or retrieves the signal with the given name.
 * @param name The name of the signal.
 * @returns The signal.
 */
export const signal = (name) => {
    return signalList[name] || new SigsetSignal(name);
};
const groupList = {};
/**
 * Creates or retrieves a group with the given name.
 * @param name The name of the group.
 * @returns The group.
 */
export const group = (name) => {
    return groupList[name] || new SigsetGroup(name);
};
class SigsetGroupElement extends HTMLElement {
    constructor() {
        super();
        _SigsetGroupElement_group.set(this, void 0);
        _SigsetGroupElement_getter.set(this, void 0);
    }
    init(group, getter) {
        this.setAttribute("group", group.name);
        __classPrivateFieldSet(this, _SigsetGroupElement_group, group, "f");
        __classPrivateFieldSet(this, _SigsetGroupElement_getter, getter, "f");
    }
    connectedCallback() {
        __classPrivateFieldGet(this, _SigsetGroupElement_group, "f").members.push(__classPrivateFieldGet(this, _SigsetGroupElement_getter, "f"));
        signal(`_enter-${__classPrivateFieldGet(this, _SigsetGroupElement_group, "f").name}`).post({
            container: this,
            getter: __classPrivateFieldGet(this, _SigsetGroupElement_getter, "f"),
            value: this.value,
        });
    }
    connectedMoveCallback() {
        // Do nothing, just prevent the default from running.
    }
    disconnectedCallback() {
        const index = __classPrivateFieldGet(this, _SigsetGroupElement_group, "f").members.indexOf(__classPrivateFieldGet(this, _SigsetGroupElement_getter, "f"));
        __classPrivateFieldGet(this, _SigsetGroupElement_group, "f").members.splice(index, 1);
        signal(`_leave-${__classPrivateFieldGet(this, _SigsetGroupElement_group, "f").name}`).post({
            container: this,
            getter: __classPrivateFieldGet(this, _SigsetGroupElement_getter, "f"),
            value: this.value,
        });
    }
    get group() {
        return __classPrivateFieldGet(this, _SigsetGroupElement_group, "f").name;
    }
    get value() {
        return typeof __classPrivateFieldGet(this, _SigsetGroupElement_getter, "f") === "function" ? __classPrivateFieldGet(this, _SigsetGroupElement_getter, "f").call(this) : __classPrivateFieldGet(this, _SigsetGroupElement_getter, "f");
    }
}
_SigsetGroupElement_group = new WeakMap(), _SigsetGroupElement_getter = new WeakMap();
customElements.define("sigset-group", SigsetGroupElement);
class SigsetGroup {
    constructor(name) {
        _SigsetGroup_name.set(this, void 0);
        _SigsetGroup_members.set(this, []);
        groupList[name] = this;
        __classPrivateFieldSet(this, _SigsetGroup_name, name, "f");
    }
    /**
     * @returns The name of the group.
     */
    get name() {
        return __classPrivateFieldGet(this, _SigsetGroup_name, "f");
    }
    /**
     * @note Internal use only.  You are likely looking for `values()`.
     * @returns The raw members of this group; either getters or values.
     */
    get members() {
        return __classPrivateFieldGet(this, _SigsetGroup_members, "f");
    }
    /**
     * Creates a new container element that belongs to the group.
     * @param getter The getter or value that corresponds to the new member.
     * @param children HTML elements that should be present within the
     * container.  Can also be added using `HTMLElement.addChild()` or similar.
     * @returns The container.
     */
    join(getter, ...children) {
        const container = new SigsetGroupElement();
        container.init(this, getter);
        container.replaceChildren(...children);
        return container;
    }
    /**
     * Gets the values of all group member currently residing in the DOM.
     * @returns All values.
     */
    values() {
        return __classPrivateFieldGet(this, _SigsetGroup_members, "f").map(getter => typeof getter === "function" ? getter() : getter);
    }
    /**
     * Listen for when an element of this group is added to the DOM.
     * @param callback The callback function.
     * @returns The controller that can be used to remove this event listener
     * from the DOM.
     */
    onAttach(callback) {
        return signal(`_enter-${__classPrivateFieldGet(this, _SigsetGroup_name, "f")}`).listen(callback);
    }
    /**
     * Listen for when an element of this group is removed from the DOM.
     * @param callback The callback function.
     * @returns The controller that can be used to remove this event listener
     * from the DOM.
     */
    onDetach(callback) {
        return signal(`_leave-${__classPrivateFieldGet(this, _SigsetGroup_name, "f")}`).listen(callback);
    }
}
_SigsetGroup_name = new WeakMap(), _SigsetGroup_members = new WeakMap();

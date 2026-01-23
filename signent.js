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
var _SignentSignal_name, _SignentSignal_controllerOfEverything, _SignentBox_group, _SignentBox_getter, _SignentGroup_name, _SignentGroup_members;
const signalList = {};
class SignentSignal {
    constructor(name) {
        _SignentSignal_name.set(this, void 0);
        _SignentSignal_controllerOfEverything.set(this, void 0);
        signalList[name] = this;
        __classPrivateFieldSet(this, _SignentSignal_name, name, "f");
        __classPrivateFieldSet(this, _SignentSignal_controllerOfEverything, new AbortController(), "f");
    }
    get name() {
        return __classPrivateFieldGet(this, _SignentSignal_name, "f");
    }
    abortAll() {
        __classPrivateFieldGet(this, _SignentSignal_controllerOfEverything, "f").abort();
    }
    post(data) {
        const event = new CustomEvent(`signent-${__classPrivateFieldGet(this, _SignentSignal_name, "f")}`, { detail: data });
        document.dispatchEvent(event);
    }
    listen(callback) {
        const controller = new AbortController();
        document.addEventListener(`signent-${__classPrivateFieldGet(this, _SignentSignal_name, "f")}`, (event) => {
            if (event instanceof CustomEvent) {
                callback(event.detail, controller);
            }
        }, { signal: AbortSignal.any([controller.signal, __classPrivateFieldGet(this, _SignentSignal_controllerOfEverything, "f").signal]) });
        return controller;
    }
}
_SignentSignal_name = new WeakMap(), _SignentSignal_controllerOfEverything = new WeakMap();
export const signal = (name) => {
    return signalList[name] || new SignentSignal(name);
};
const groupList = {};
export const group = (name) => {
    return groupList[name] || new SignentGroup(name);
};
class SignentBox extends HTMLElement {
    constructor() {
        super();
        _SignentBox_group.set(this, void 0);
        _SignentBox_getter.set(this, void 0);
    }
    init(group, getter) {
        this.setAttribute("group", group.name);
        __classPrivateFieldSet(this, _SignentBox_group, group, "f");
        __classPrivateFieldSet(this, _SignentBox_getter, getter, "f");
    }
    connectedCallback() {
        __classPrivateFieldGet(this, _SignentBox_group, "f").members.push(__classPrivateFieldGet(this, _SignentBox_getter, "f"));
        signal(`_enter-${__classPrivateFieldGet(this, _SignentBox_group, "f").name}`).post({
            container: this,
            getter: __classPrivateFieldGet(this, _SignentBox_getter, "f"),
            value: this.value,
        });
    }
    disconnectedCallback() {
        const index = __classPrivateFieldGet(this, _SignentBox_group, "f").members.indexOf(__classPrivateFieldGet(this, _SignentBox_getter, "f"));
        __classPrivateFieldGet(this, _SignentBox_group, "f").members.splice(index, 1);
        signal(`_leave-${__classPrivateFieldGet(this, _SignentBox_group, "f").name}`).post({
            container: this,
            getter: __classPrivateFieldGet(this, _SignentBox_getter, "f"),
            value: this.value,
        });
    }
    get group() {
        return __classPrivateFieldGet(this, _SignentBox_group, "f").name;
    }
    get value() {
        return typeof __classPrivateFieldGet(this, _SignentBox_getter, "f") === "function" ? __classPrivateFieldGet(this, _SignentBox_getter, "f").call(this) : __classPrivateFieldGet(this, _SignentBox_getter, "f");
    }
}
_SignentBox_group = new WeakMap(), _SignentBox_getter = new WeakMap();
customElements.define("signent-box", SignentBox);
class SignentGroup {
    constructor(name) {
        _SignentGroup_name.set(this, void 0);
        _SignentGroup_members.set(this, []);
        groupList[name] = this;
        __classPrivateFieldSet(this, _SignentGroup_name, name, "f");
    }
    get name() {
        return __classPrivateFieldGet(this, _SignentGroup_name, "f");
    }
    get members() {
        return __classPrivateFieldGet(this, _SignentGroup_members, "f");
    }
    join(getter, ...children) {
        const container = new SignentBox();
        container.init(this, getter);
        container.replaceChildren(...children);
        return container;
    }
    values() {
        return __classPrivateFieldGet(this, _SignentGroup_members, "f").map(getter => typeof getter === "function" ? getter() : getter);
    }
    onAttach(callback) {
        return signal(`_enter-${__classPrivateFieldGet(this, _SignentGroup_name, "f")}`).listen(callback);
    }
    onDetach(callback) {
        return signal(`_leave-${__classPrivateFieldGet(this, _SignentGroup_name, "f")}`).listen(callback);
    }
}
_SignentGroup_name = new WeakMap(), _SignentGroup_members = new WeakMap();

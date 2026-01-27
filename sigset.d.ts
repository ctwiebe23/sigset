/**
 * The data passed between signals.
 */
export type SigsetData = any;
/**
 * The callback function used by signal listeners.
 * @prop data The data that was received.
 * @prop controller The controller that can be used to remove this event
 * listener from the DOM.
 */
export type SigsetCallback = (data: SigsetData, controller: AbortController) => undefined;
declare class SigsetSignal {
    #private;
    constructor(name: string);
    /**
     * @returns The name of the signal.
     */
    get name(): string;
    /**
     * Removes all event listeners related to this signal from the DOM
     */
    abortAll(): void;
    /**
     * Dispatches an event.
     * @param data The data to be transmit.
     */
    post(data: SigsetData): void;
    /**
     * Listens for a signal.
     * @param callback The callback to be triggered when a signal is posted.
     * @returns The controller that can be used to remove this event listener
     * from the DOM.
     */
    listen(callback: SigsetCallback): AbortController;
}
/**
 * Creates or retrieves the signal with the given name.
 * @param name The name of the signal.
 * @returns The signal.
 */
export declare const signal: (name: string) => SigsetSignal;
/**
 * The value of a group member, or a getter that returns that value.
 */
export type SigsetGroupGetter = () => any | any;
/**
 * Creates or retrieves a group with the given name.
 * @param name The name of the group.
 * @returns The group.
 */
export declare const group: (name: string) => SigsetGroup;
declare class SigsetGroupElement extends HTMLElement {
    #private;
    constructor();
    init(group: SigsetGroup, getter: SigsetGroupGetter): void;
    connectedCallback(): void;
    connectedMoveCallback(): void;
    disconnectedCallback(): void;
    get group(): string;
    get value(): any;
}
declare class SigsetGroup {
    #private;
    constructor(name: string);
    /**
     * @returns The name of the group.
     */
    get name(): string;
    /**
     * @note Internal use only.  You are likely looking for `values()`.
     * @returns The raw members of this group; either getters or values.
     */
    get members(): SigsetGroupGetter[];
    /**
     * Creates a new container element that belongs to the group.
     * @param getter The getter or value that corresponds to the new member.
     * @param children HTML elements that should be present within the
     * container.  Can also be added using `HTMLElement.addChild()` or similar.
     * @returns The container.
     */
    join(getter: SigsetGroupGetter, ...children: HTMLElement[]): SigsetGroupElement;
    /**
     * Gets the values of all group member currently residing in the DOM.
     * @returns All values.
     */
    values(): any[];
    /**
     * Listen for when an element of this group is added to the DOM.
     * @param callback The callback function.
     * @returns The controller that can be used to remove this event listener
     * from the DOM.
     */
    onAttach(callback: SigsetGroupCallback): AbortController;
    /**
     * Listen for when an element of this group is removed from the DOM.
     * @param callback The callback function.
     * @returns The controller that can be used to remove this event listener
     * from the DOM.
     */
    onDetach(callback: SigsetGroupCallback): AbortController;
}
/**
 * The data returned by a group attach / detach listener.
 * @prop container The Sigset container corrsponding to the member in question.
 * @prop getter The Sigset getter corrsponding to the member in question.
 * @prop container The Sigset value corrsponding to the member in question.
 */
export type SigsetGroupData = {
    container: SigsetGroupElement;
    getter: SigsetGroupGetter;
    value: any;
};
/**
 * The callback function used by group signal listeners.
 * @prop data The data that was received.
 * @prop controller The controller that can be used to remove this event
 * listener from the DOM.
 */
export type SigsetGroupCallback = (data: SigsetGroupData, controller: AbortController) => undefined;
export {};

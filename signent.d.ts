export type SignentData = any;
export type SignentCallback = (data: SignentData, controller: AbortController) => undefined;
declare class SignentSignal {
    #private;
    constructor(name: string);
    get name(): string;
    abortAll(): void;
    post(data: SignentData): void;
    listen(callback: SignentCallback): AbortController;
}
export declare const signal: (name: string) => SignentSignal;
export type SignentGroupGetter = () => any | any;
export declare const group: (name: string) => SignentGroup;
declare class SignentBox extends HTMLElement {
    #private;
    constructor();
    init(group: SignentGroup, getter: SignentGroupGetter): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    get group(): string;
    get value(): any;
}
declare class SignentGroup {
    #private;
    constructor(name: string);
    get name(): string;
    get members(): SignentGroupGetter[];
    join(getter: SignentGroupGetter, ...children: HTMLElement[]): SignentBox;
    values(): any[];
    onAttach(callback: SignentGroupCallback): AbortController;
    onDetach(callback: SignentGroupCallback): AbortController;
}
export type SignentGroupData = {
    container: SignentBox;
    getter: SignentGroupGetter;
    value: any;
};
type SignentGroupCallback = (data: SignentGroupData, controller: AbortController) => undefined;
export {};

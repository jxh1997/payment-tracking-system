export interface TableItem {
    [x: string]: string | number | Date;
    id: number;
    name: string;
    thumb: string;
    money: number;
    state: string;
    date: string;
    address: string;
    deliverymanId: string;
    salesmanId: string;
}
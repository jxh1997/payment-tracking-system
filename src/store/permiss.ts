import { defineStore } from 'pinia';

interface ObjectList {
    [key: string]: string[];
}

export const usePermissStore = defineStore('permiss', {
    state: () => {
        console.log(90);
        const defaultList: ObjectList = {
            admin: [
                '0',
                '1',
                '11',
                '12',
                '5',
                '6',
            ],
            user: ['5', '6'],
        };
        const username = localStorage.getItem('vuems_name');
        return {
            key: (username == 'superadmin' ? defaultList.admin : defaultList.user) as string[],
            defaultList,
        };
    },
    actions: {
        handleSet(val: string[]) {
            this.key = val;
        },
    },
});

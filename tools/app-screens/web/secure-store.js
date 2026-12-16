export const AFTER_FIRST_UNLOCK = 0;
export const getItemAsync = async (k) => localStorage.getItem('ss_' + k);
export const setItemAsync = async (k, v) => void localStorage.setItem('ss_' + k, v);
export const deleteItemAsync = async (k) => void localStorage.removeItem('ss_' + k);

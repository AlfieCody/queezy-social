export const documentDirectory = 'doc/'; export const cacheDirectory = 'cache/';
export const getInfoAsync = async (p) => ({ exists: localStorage.getItem('fs_' + p) != null });
export const readAsStringAsync = async (p) => localStorage.getItem('fs_' + p);
export const writeAsStringAsync = async (p, v) => void localStorage.setItem('fs_' + p, v);
export const deleteAsync = async (p) => void localStorage.removeItem('fs_' + p);
export const makeDirectoryAsync = async () => {}; export const copyAsync = async () => {};

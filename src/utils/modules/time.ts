export const formatDateTime = (source: Date) => {
    const year = source.getFullYear();
    const month = `${source.getMonth() + 1}`.padStart(2, "0");
    const day = `${source.getDate()}`.padStart(2, "0");
    const hours = `${source.getHours()}`.padStart(2, "0");
    const minutes = `${source.getMinutes()}`.padStart(2, "0");

    return `${year}-${month}-${day} ${hours}:${minutes}`;
};
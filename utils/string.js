export default class StringUtils {
    static formatToRupiah(amount) {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0, // remove decimals
            maximumFractionDigits: 0,
        }).format(amount);
    }
}
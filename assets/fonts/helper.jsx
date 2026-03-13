export const getFontFamily = (base = "SourGummy" , weight) => {
    switch (weight) {
        case '100':
            return `${base}-Thin`;
        case '200':
            return `${base}-Light`;
        case '300':
            return `${base}-Regular`;
        case '400':
            return `${base}-Medium`;
        case '500':
            return `${base}-SemiBold`;
        case '600':
            return `${base}-Bold`;
        case '700':
            return `${base}-ExtraBold`;
        case '800':
            return `${base}-Black`;
        case 'normal':
            return `${base}-Regular`;
        default:
            return `${base}-Regular`;
    }
}
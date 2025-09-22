export class DateUtil {
    /**
     * Formats a date to display month and day (e.g., "Jan 15")
     */
    public static formatLocalDate(date: string | Date): string {
        const dateObj = new Date(date);
        const months = [
            'Jan',
            'Feb',
            'Mar',
            'Apr',
            'May',
            'Jun',
            'Jul',
            'Aug',
            'Sep',
            'Oct',
            'Nov',
            'Dec',
        ];
        return `${months[dateObj.getMonth()]} ${dateObj.getDate()}`;
    }

    /**
     * Formats a date to display time with AM/PM (e.g., "02:30:45.12 PM")
     */
    public static formatLocalTime(date: string | Date): string {
        const dateObj = new Date(date);

        const pad = (num: number, size = 2) => num.toString().padStart(size, '0');

        let hours = dateObj.getHours();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        if (hours === 0) hours = 12;

        const minutes = pad(dateObj.getMinutes());
        const seconds = pad(dateObj.getSeconds());

        // milliseconds to hundredths of a second (2 digits)
        const hundredths = pad(Math.floor(dateObj.getMilliseconds() / 10));

        return `${pad(hours)}:${minutes}:${seconds}.${hundredths} ${ampm}`;
    }

    /**
     * Converts a Date to local ISO string format for datetime-local inputs (YYYY-MM-DDTHH:mm)
     */
    public static toLocalISOString(date: Date): string {
        const tzOffset = date.getTimezoneOffset() * 60000; // offset in ms
        const localDate = new Date(date.getTime() - tzOffset);
        return localDate.toISOString().slice(0, 16); // "YYYY-MM-DDTHH:mm"
    }
}

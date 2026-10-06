export type NotificationType = 'NEW' | 'PREVIOUSLY_NOTIFIED';
export interface TonerReading {
    printerName: string;
    tonerColor: string;
    percentage: number;
    notificationType?: NotificationType;
}
export interface PrinterErrorEvent {
    printerName: string;
    location?: string;
    errorType: string;
    queuedJobs?: number;
    detectedAt: Date;
}
export interface PaperCutEmailContent {
    tonerReadings: TonerReading[];
    printerErrors: PrinterErrorEvent[];
}
export declare function isPaperCutNotification(subject: string): boolean;
export declare function parsePaperCutEmailContent(body: string): PaperCutEmailContent;

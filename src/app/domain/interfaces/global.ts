export interface RecordRow {
    empId: number;
    projectId: number;
    dateFrom: Date;
    dateTo: Date;
}

export interface TableDataByProject {
    projectId: number;
    days: number;
}

export interface PairResult {
    emp1: number;
    emp2: number;
    totalDays: number;
    projects: { projectId: number; days: number }[];
}

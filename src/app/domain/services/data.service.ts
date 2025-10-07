import { Injectable } from "@angular/core";
import { getOverlappingDaysInIntervals } from "date-fns";

import { PairResult, RecordRow } from "../interfaces/global";

@Injectable({
    providedIn: 'root'
})
export class DataService {

    public findLongestPair(rows: RecordRow[]): PairResult | null {

        if (!rows || rows.length === 0) return null;

        let longestPeriod: { emp1: number; emp2: number; total: number; projects: Map<number, number> } | null = null;

        // group by projectId
        const projects: Map<number, RecordRow[]> = this.groupByProject(rows);

        // compare every pair in a project
        const pairs: Map<string, { emp1: number; emp2: number; total: number; projects: Map<number, number> }> = this.compareProjectEmployess(projects);

        for (const pair of pairs.values()) {

            if (!longestPeriod || pair.total > longestPeriod.total) {
                longestPeriod = pair;
            }
        }

        if (!longestPeriod) return null;

        const results: PairResult = {
            emp1: longestPeriod.emp1,
            emp2: longestPeriod.emp2,
            totalDays: longestPeriod.total,
            projects: Array.from(longestPeriod.projects.entries()).map(([pid, days]) => ({ projectId: pid, days }))
        }

        return results;
    }

    public groupEmployeePairs(rows: RecordRow[]): PairResult[] | null {

        if (!rows || rows.length === 0) return null;

        const results: PairResult[] = [];

        // group by projectId
        const projects: Map<number, RecordRow[]> = this.groupByProject(rows);

        // compare every pair in a project
        const pairs: Map<string, { emp1: number; emp2: number; total: number; projects: Map<number, number> }> = this.compareProjectEmployess(projects);

        for (const pair of pairs.values()) {

            const result: PairResult = {
                emp1: pair.emp1,
                emp2: pair.emp2,
                totalDays: pair.total,
                projects: Array.from(pair.projects.entries()).map(([pid, days]) => ({ projectId: pid, days }))
            }

            results.push(result);
        }

        return results.sort((a, b) => b.totalDays - a.totalDays);
    }

    private groupByProject(rows: RecordRow[]): Map<number, RecordRow[]> {

        const projects = new Map<number, RecordRow[]>();

        rows.forEach((row: RecordRow) => {

            if (!projects.has(row.projectId)) {

                projects.set(row.projectId, []);
            }

            projects.get(row.projectId)!.push(row);
        });

        return projects;
    }

    private compareProjectEmployess(projects: Map<number, RecordRow[]>): Map<string, { emp1: number; emp2: number; total: number; projects: Map<number, number> }> {

        // map of pairKey -> { totalDays, map projectId->days }
        const pairTotals = new Map<string, { emp1: number; emp2: number; total: number; projects: Map<number, number> }>();

        for (const [projectId, records] of projects.entries()) {

            for (let i = 0; i < records.length; i++) {

                for (let j = i + 1; j < records.length; j++) {

                    const empA = records[i];
                    const empB = records[j];

                    if (empA.empId === empB.empId) continue;

                    const days = getOverlappingDaysInIntervals({ start: empA.dateFrom, end: empA.dateTo }, { start: empB.dateFrom, end: empB.dateTo });

                    if (days <= 0) continue;

                    const key = `${empA.empId}|${empB.empId}`;

                    if (!pairTotals.has(key)) {
                        pairTotals.set(key, { emp1: empA.empId, emp2: empB.empId, total: 0, projects: new Map() });
                    }

                    const entry = pairTotals.get(key)!;

                    entry.total += days;
                    entry.projects.set(projectId, (entry.projects.get(projectId) ?? 0) + days);
                }
            }
        }

        return pairTotals;
    }
}

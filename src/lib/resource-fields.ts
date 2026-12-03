export const resourceSubjects = ['Literature', 'History', 'Mathematics', 'Science', 'Geography', 'Arts', 'Citizenship', 'Computing', 'Health', 'Languages', 'Personal finance', 'Study skills'] as const;
export const resourceFormats = ['eBook', 'eTextbook', 'Illustrated eBook', 'Interactive resource', 'Primary-source document', 'Primary-source set', 'Interactive online textbook', 'Teacher resource portal', 'Interactive course', 'Online course', 'Interactive simulation', 'Reference collection', 'Lesson collection', 'Educational article'] as const;
export const sourceAccessKinds = ['read-online', 'view-pdf', 'external-resource', 'abstract-only'] as const;
export const deweyNotation = /^\d{3}(?:[./']\d+|\/\.\d+)*$/;

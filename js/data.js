// 60 sample posts. The WordPress importer or dashboard export replaces this file.
window.POSTS = (() => {
  const topics = {
    'Business Central': ['number series','customer cards','sales orders','job queues','permission sets','report layouts'],
    'Power Automate': ['approval flows','email alerts','error handling','scheduled flows'],
    'Power Apps': ['canvas layouts','form validation','galleries','offline data'],
    'Power BI': ['measures','date tables','report themes','drill-through']
  };
  const all = Object.entries(topics).flatMap(([c, list]) => list.map(t => [c, t]));
  const angles = ['Getting started with','Common mistakes with','A checklist for'];
  return Array.from({length: 60}, (_, i) => {
    const [category, topic] = all[(i * 5) % all.length];
    const d = new Date(Date.UTC(2026, 11, 9) - i * 4 * 864e5);
    return {id: String(i + 1), category, date: d.toISOString().slice(0, 10),
      title: `${angles[Math.floor(i / all.length)]} ${topic}`,
      content: `<p>This is sample content about ${topic} in ${category}.</p><h2>Before you start</h2><p>Use a test environment and note the current settings.</p><h2>Steps</h2><ol><li>Open the relevant setup page.</li><li>Make one change.</li><li>Test it with sample data.</li></ol>`};
  });
})();

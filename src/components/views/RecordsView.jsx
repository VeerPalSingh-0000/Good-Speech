// src/components/views/RecordsView.jsx

import React, { useState, useMemo } from 'react';
import PropTypes from 'prop-types';
import { Trash2 } from 'lucide-react';
import { formatTime, calculateQuality } from '../../utilities/helpers';
import Tabs from '../ui/Tabs';
import Card from '../ui/Card';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import EmptyState from '../ui/EmptyState';

const getDateGroupLabel = (timestamp) => {
  if (!timestamp) return 'Unknown date';
  const d = timestamp?.seconds ? new Date(timestamp.seconds * 1000) : new Date(timestamp);
  if (isNaN(d.getTime())) return 'Unknown date';

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const target = new Date(d);
  target.setHours(0, 0, 0, 0);

  if (target.getTime() === today.getTime()) return 'Today';
  if (target.getTime() === yesterday.getTime()) return 'Yesterday';
  return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
};

const formatClockTime = (timestamp) => {
  if (!timestamp) return '';
  const d = timestamp?.seconds ? new Date(timestamp.seconds * 1000) : new Date(timestamp);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
};

const getTimestampMs = (rec) => {
  if (!rec?.timestamp) return 0;
  if (rec.timestamp?.seconds) return rec.timestamp.seconds * 1000;
  const d = new Date(rec.timestamp);
  return isNaN(d.getTime()) ? 0 : d.getTime();
};

const RecordsView = ({
  records = { sounds: [], varnmala: [], stories: [] },
  deleteRecord = () => {},
}) => {
  const [activeTab, setActiveTab] = useState('sounds');
  const [pendingDelete, setPendingDelete] = useState(null);

  const soundRecords = useMemo(
    () => [...(records?.sounds || [])].sort((a, b) => getTimestampMs(b) - getTimestampMs(a)),
    [records?.sounds]
  );

  const varnmalaRecords = useMemo(
    () => [...(records?.varnmala || [])].sort((a, b) => getTimestampMs(b) - getTimestampMs(a)),
    [records?.varnmala]
  );

  const storyRecords = useMemo(
    () => [...(records?.stories || [])].sort((a, b) => getTimestampMs(b) - getTimestampMs(a)),
    [records?.stories]
  );

  const audioRecords = useMemo(
    () =>
      [
        ...soundRecords.map((r) => ({ ...r, exerciseType: 'Sound' })),
        ...storyRecords.map((r) => ({ ...r, exerciseType: 'Story' })),
      ]
        .filter((r) => r.audioUrl)
        .sort((a, b) => getTimestampMs(b) - getTimestampMs(a)),
    [soundRecords, storyRecords]
  );

  const activeList = useMemo(() => {
    switch (activeTab) {
      case 'varnmala':
        return varnmalaRecords;
      case 'stories':
        return storyRecords;
      case 'audio':
        return audioRecords;
      default:
        return soundRecords;
    }
  }, [activeTab, soundRecords, varnmalaRecords, storyRecords, audioRecords]);

  const groupedByDate = useMemo(() => {
    const groups = [];
    const map = new Map();

    activeList.forEach((rec) => {
      const label = getDateGroupLabel(rec.timestamp);
      if (!map.has(label)) {
        const arr = [];
        map.set(label, arr);
        groups.push({ label, items: arr });
      }
      map.get(label).push(rec);
    });

    return groups;
  }, [activeList]);

  const confirmDelete = () => {
    if (!pendingDelete) return;
    deleteRecord(pendingDelete.id, pendingDelete.type);
    setPendingDelete(null);
  };

  return (
    <div className="max-w-[1040px] mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[26px] lg:text-[34px] font-bold font-display text-text leading-[1.25]">
            My records
          </h1>
          <p className="text-[14px] text-muted">
            Every saved sound, reading session, and recording.
          </p>
        </div>

        <Tabs
          value={activeTab}
          onChange={setActiveTab}
          ariaLabel="Record categories"
          items={[
            { value: 'sounds', label: 'Sounds' },
            { value: 'varnmala', label: 'Varnmala' },
            { value: 'stories', label: 'Reading' },
            { value: 'audio', label: 'Audio' },
          ]}
        />
      </div>

      {groupedByDate.length === 0 ? (
        <EmptyState
          mood="sleepy"
          message="No practice saved yet. Start with one sound."
          actionLabel="Go to practice"
          actionTo="/varnmala"
        />
      ) : (
        <div className="space-y-6">
          {groupedByDate.map((group) => (
            <section key={group.label} className="space-y-2.5">
              <h2 className="text-[14px] font-semibold text-muted px-1">{group.label}</h2>
              <div className="space-y-2">
                {group.items.map((rec) => {
                  const clock = formatClockTime(rec.timestamp);

                  return (
                    <Card
                      key={`${activeTab}-${rec.id}`}
                      className="!p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-4 min-w-0 flex-1">
                        {activeTab === 'sounds' && (
                          <>
                            <span
                              lang="hi"
                              className="w-11 h-11 rounded-tile bg-primary-soft text-primary-text font-display font-semibold text-[22px] flex items-center justify-center shrink-0"
                            >
                              {rec.sound}
                            </span>
                            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                              <span className="text-[18px] font-semibold text-text tabular-nums">
                                {formatTime(rec.time)}
                              </span>
                              {clock && <span className="text-[13px] text-muted">{clock}</span>}
                            </div>
                          </>
                        )}

                        {activeTab === 'varnmala' && (
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                            <span className="text-[18px] font-semibold text-text tabular-nums">
                              {formatTime(rec.time)}
                            </span>
                            <span lang="hi" className="px-2.5 py-0.5 rounded-full bg-surface-soft text-[13px] font-medium text-text">
                              {rec.quality || calculateQuality((rec.time || 0) / 10)}
                            </span>
                            {clock && <span className="text-[13px] text-muted">{clock}</span>}
                          </div>
                        )}

                        {activeTab === 'stories' && (
                          <div className="min-w-0 flex-1">
                            <p className="text-[16px] font-semibold text-text truncate">
                              {rec.storyTitle || 'Reading session'}
                            </p>
                            <p className="text-[13px] text-muted tabular-nums">
                              {formatTime(rec.time)} {clock ? `· ${clock}` : ''}
                            </p>
                          </div>
                        )}

                        {activeTab === 'audio' && (
                          <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
                            <div className="min-w-0 sm:w-48">
                              <p className="text-[15px] font-semibold text-text truncate">
                                {rec.exerciseType === 'Sound'
                                  ? `Sound: ${rec.sound}`
                                  : rec.storyTitle || 'Story recording'}
                              </p>
                              {clock && <p className="text-[13px] text-muted">{clock}</p>}
                            </div>
                            <audio src={rec.audioUrl} controls className="h-10 w-full sm:max-w-xs" />
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setPendingDelete({
                            id: rec.id,
                            type: activeTab === 'audio' ? undefined : activeTab,
                            label:
                              rec.sound || rec.storyTitle || `${group.label} ${clock}`,
                          })
                        }
                        aria-label={`Delete record ${rec.sound || rec.storyTitle || ''}`}
                        className="w-11 h-11 rounded-control text-muted hover:text-danger hover:bg-danger/10 flex items-center justify-center transition self-end sm:self-center shrink-0 cursor-pointer"
                      >
                        <Trash2 size={18} strokeWidth={1.75} />
                      </button>
                    </Card>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title="Delete this record?"
        footer={
          <div className="flex justify-end gap-2.5">
            <Button variant="secondary" onClick={() => setPendingDelete(null)}>
              Cancel
            </Button>
            <Button variant="dangerSolid" onClick={confirmDelete}>
              Delete
            </Button>
          </div>
        }
      >
        <p className="text-[15px] text-muted">
          This removes the saved session permanently from your history.
        </p>
      </Modal>
    </div>
  );
};

RecordsView.propTypes = {
  records: PropTypes.shape({
    sounds: PropTypes.array,
    varnmala: PropTypes.array,
    stories: PropTypes.array,
  }),
  deleteRecord: PropTypes.func,
};

export default RecordsView;

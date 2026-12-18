/** Sent when you've read a channel, so the navigation can clear its count. Detail: { channel }. */
export const CHANNEL_READ_EVENT = 'ceodesk:channel-read';

/** A channel's name in channel_reads and in the unread counts. */
export const channelKeyOf = {
  company: 'company',
  team: (id: string) => `team:${id}`,
  project: (id: string) => `project:${id}`,
};

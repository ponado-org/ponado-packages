import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
	createGoogleCalendarClient,
	isCalendarEntryMissing
} from '../src/google-calendar/index.js';

const api = vi.hoisted(() => ({
	delete: vi.fn()
}));

vi.mock('@googleapis/calendar', () => ({
	calendar: () => ({ events: { delete: api.delete } })
}));

const key = {
	client_email: 'sa@project.iam.gserviceaccount.com',
	private_key: 'not-a-real-pem'
};

const logger = { info: () => {}, warn: () => {}, error: () => {} };

function createClient() {
	return createGoogleCalendarClient({
		serviceAccountJson: JSON.stringify(key),
		logger
	});
}

beforeEach(() => {
	api.delete.mockReset();
});

describe('isCalendarEntryMissing', () => {
	it('recognises 404 and 410 in every error shape Google uses', () => {
		expect(isCalendarEntryMissing({ code: 404 })).toBe(true);
		expect(isCalendarEntryMissing({ code: 410 })).toBe(true);
		expect(isCalendarEntryMissing({ status: 404 })).toBe(true);
		expect(isCalendarEntryMissing({ response: { status: 410 } })).toBe(true);
		expect(isCalendarEntryMissing({ code: '404' })).toBe(true);
		expect(isCalendarEntryMissing({ code: 500 })).toBe(false);
		expect(isCalendarEntryMissing(new Error('boom'))).toBe(false);
	});
});

describe('upsertEvent', () => {
	it('updates an event whose stored id still resolves', async () => {
		const client = createClient();
		const update = vi.spyOn(client, 'updateEvent').mockResolvedValue({ id: 'live' });
		const insert = vi.spyOn(client, 'insertEvent');

		const result = await client.upsertEvent({
			eventId: 'live',
			event: { summary: 'Task' },
			calendarId: 'calendar@example.com'
		});

		expect(update).toHaveBeenCalledWith({
			eventId: 'live',
			event: { summary: 'Task' },
			calendarId: 'calendar@example.com'
		});
		expect(result).toEqual({ event: { id: 'live' }, created: false });
		expect(insert).not.toHaveBeenCalled();
	});

	it('creates a fresh event when the stored id is stale (404)', async () => {
		const client = createClient();
		vi.spyOn(client, 'updateEvent').mockRejectedValue({ code: 404 });
		const insert = vi.spyOn(client, 'insertEvent').mockResolvedValue({ id: 'fresh' });

		const result = await client.upsertEvent({
			eventId: 'stale',
			event: { summary: 'Task' },
			calendarId: 'calendar@example.com'
		});

		expect(insert).toHaveBeenCalledWith({
			event: { summary: 'Task' },
			calendarId: 'calendar@example.com'
		});
		expect(result).toEqual({ event: { id: 'fresh' }, created: true });
	});

	it('creates directly when no event id is stored', async () => {
		const client = createClient();
		const update = vi.spyOn(client, 'updateEvent');
		const insert = vi.spyOn(client, 'insertEvent').mockResolvedValue({ id: 'fresh' });

		const result = await client.upsertEvent({
			event: { summary: 'Task' },
			calendarId: 'calendar@example.com'
		});

		expect(update).not.toHaveBeenCalled();
		expect(result.created).toBe(true);
		expect(insert).toHaveBeenCalledTimes(1);
	});

	it('does not swallow real update failures', async () => {
		const client = createClient();
		const error = Object.assign(new Error('Server Error'), { code: 500 });
		vi.spyOn(client, 'updateEvent').mockRejectedValue(error);
		vi.spyOn(client, 'insertEvent');

		await expect(
			client.upsertEvent({
				eventId: 'live',
				event: { summary: 'Task' },
				calendarId: 'calendar@example.com'
			})
		).rejects.toBe(error);
	});

	it('throws when Google creates an event without an id', async () => {
		const client = createClient();
		vi.spyOn(client, 'insertEvent').mockResolvedValue({});

		await expect(
			client.upsertEvent({
				event: { summary: 'Task' },
				calendarId: 'calendar@example.com'
			})
		).rejects.toThrow('no event id');
	});
});

describe('syncEvents', () => {
	it('reports each target independently and echoes the context', async () => {
		const client = createClient();
		vi.spyOn(client, 'upsertEvent')
			.mockResolvedValueOnce({ event: { id: 'fresh' }, created: true })
			.mockRejectedValueOnce(Object.assign(new Error('Not Found'), { code: 404 }));

		const results = await client.syncEvents({
			targets: [
				{ calendarId: 'calendar-1', eventId: 'stale', context: { personId: 1 } },
				{ calendarId: 'calendar-2', eventId: null, context: { personId: 2 } }
			],
			event: { summary: 'Task' }
		});

		expect(results).toEqual([
			{
				ok: true,
				calendarId: 'calendar-1',
				eventId: 'fresh',
				created: true,
				context: { personId: 1 }
			},
			{
				ok: false,
				calendarId: 'calendar-2',
				error: expect.any(Error),
				context: { personId: 2 }
			}
		]);
	});
});

describe('deleteEvent', () => {
	it('treats an already deleted event (404/410) as success', async () => {
		const client = createClient();
		await client.init();

		api.delete.mockRejectedValueOnce({ code: 404 });
		await expect(
			client.deleteEvent({ calendarId: 'calendar@example.com', eventId: 'gone' })
		).resolves.toBeUndefined();

		api.delete.mockRejectedValueOnce({ code: 410 });
		await expect(
			client.deleteEvent({ calendarId: 'calendar@example.com', eventId: 'gone' })
		).resolves.toBeUndefined();
	});

	it('rethrows real failures', async () => {
		const client = createClient();
		await client.init();
		const error = Object.assign(new Error('Server Error'), { code: 500 });
		api.delete.mockRejectedValueOnce(error);

		await expect(
			client.deleteEvent({ calendarId: 'calendar@example.com', eventId: 'live' })
		).rejects.toBe(error);
	});
});

describe('deleteEvents', () => {
	it('reports per-target outcomes instead of failing the batch', async () => {
		const client = createClient();
		vi.spyOn(client, 'deleteEvent')
			.mockResolvedValueOnce(undefined)
			.mockRejectedValueOnce(Object.assign(new Error('Server Error'), { code: 500 }));

		const results = await client.deleteEvents([
			{ calendarId: 'calendar-1', eventId: 'a', context: 1 },
			{ calendarId: 'calendar-2', eventId: 'b', context: 2 }
		]);

		expect(results).toEqual([
			{ ok: true, calendarId: 'calendar-1', eventId: 'a', context: 1 },
			{
				ok: false,
				calendarId: 'calendar-2',
				eventId: 'b',
				error: expect.any(Error),
				context: 2
			}
		]);
	});
});

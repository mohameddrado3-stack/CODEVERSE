import { useState } from 'react'
import { askForNotificationPermission, readNotificationSettings, writeNotificationSettings, type NotificationSettings as Settings } from '../lib/notifications'
import { refreshNotifications } from '../lib/notifications-refresh'
import { isNative } from '../lib/native'

// Reminders. The permission is asked for here, when he turns them on, with the reason on screen.
export default function NotificationSettings() {
  const [settings, setSettings] = useState<Settings>(readNotificationSettings)
  const [note, setNote] = useState('')
  const save = (next: Settings) => { setSettings(next); writeNotificationSettings(next); void refreshNotifications() }

  const toggleMaster = async (on: boolean) => {
    setNote('')
    if (!on) { save({ ...settings, enabled: false }); return }
    const outcome = await askForNotificationPermission()
    if (outcome === 'denied') { setNote('الإذن اترفض. تقدر تشغّله من إعدادات الإشعارات في الجهاز.'); return }
    if (outcome === 'unavailable') setNote(isNative() ? 'التذكيرات مش متاحة على الجهاز ده.' : 'التذكيرات بتشتغل في تطبيق الموبايل بس.')
    save({ ...settings, enabled: outcome === 'granted' })
  }

  return (
    <section className="notification-settings" aria-label="التذكيرات">
      <strong>تذكيرات</strong>
      <p>تذكير هادي بمواعيد مذاكرتك. مفيش إنذارات دقيقة، فممكن التذكير يتأخر كام دقيقة عشان بطارية الموبايل.</p>
      <label className="ai-consent-toggle"><input type="checkbox" checked={settings.enabled} onChange={event => void toggleMaster(event.target.checked)} /><span>شغّل التذكيرات</span></label>
      {settings.enabled && <>
        <label className="ai-consent-toggle"><input type="checkbox" checked={settings.dailyReminder} onChange={event => save({ ...settings, dailyReminder: event.target.checked })} /><span>تذكير يومي</span></label>
        {settings.dailyReminder && <label className="notification-time"><span>الوقت</span><input type="time" value={settings.dailyTime} onChange={event => event.target.value && save({ ...settings, dailyTime: event.target.value })} /></label>}
        <label className="ai-consent-toggle"><input type="checkbox" checked={settings.dueReminder} onChange={event => save({ ...settings, dueReminder: event.target.checked })} /><span>لما يكون عندي بطاقات مراجعة</span></label>
        <label className="ai-consent-toggle"><input type="checkbox" checked={settings.streakWarning} onChange={event => save({ ...settings, streakWarning: event.target.checked })} /><span>تنبيه قبل ما الاستمرارية تتكسر</span></label>
      </>}
      {note && <p role="status">{note}</p>}
    </section>
  )
}

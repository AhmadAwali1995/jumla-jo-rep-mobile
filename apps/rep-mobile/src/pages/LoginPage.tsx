import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { currentRepId, representatives } from '@shared'
import { useLocale } from '../i18n/LocaleContext'
import { useRepDemo } from '../state/RepDemoContext'

export function LoginPage() {
  const { t, toggleLocale } = useLocale()
  const { authed, login } = useRepDemo()
  const [phone, setPhone] = useState(
    () => representatives.find((r) => r.id === currentRepId)?.contact.phone ?? '0790000009',
  )
  const [password, setPassword] = useState('demo')

  if (authed) return <Navigate to="/" replace />

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!phone.trim() || !password.trim()) return
    login()
  }

  return (
    <div className="phone-shell auth">
      <div className="login-screen">
        <div className="login-toolbar">
          <button type="button" className="chip-btn" onClick={toggleLocale}>
            {t('langToggle')}
          </button>
        </div>
        <div className="login-brand">
          <strong>{t('brand')}</strong>
          <span>{t('loginTitle')}</span>
        </div>
        <div className="card">
          <p className="muted" style={{ marginTop: 0 }}>
            {t('loginHint')}
          </p>
          <form onSubmit={onSubmit}>
            <div className="field">
              <label htmlFor="phone">{t('phone')}</label>
              <input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                inputMode="tel"
                autoComplete="tel"
              />
            </div>
            <div className="field">
              <label htmlFor="password">{t('password')}</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>
            <button type="submit" className="primary-btn">
              {t('login')}
            </button>
          </form>
        </div>
        <p className="muted" style={{ textAlign: 'center', margin: 0 }}>
          {t('demoNote')}
        </p>
      </div>
    </div>
  )
}

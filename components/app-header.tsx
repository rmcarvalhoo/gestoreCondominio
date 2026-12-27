import Image from 'next/image'
import { logoutAction } from '@/app/actions/auth'
import { withBase } from '@/lib/base-path'

export function AppHeader({ userName }: { userName: string }) {
  return (
    <header className="bg-[#0d1f3c] shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Image
          src={withBase('/logo.jpeg')}
          alt="Gestorê Condomínio"
          width={130}
          height={46}
          className="object-contain rounded"
        />
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-white hidden sm:block">{userName}</span>
          <form action={logoutAction}>
            <button type="submit" className="text-sm text-white/60 hover:text-[#c9a84c] hover:underline transition">
              Sair
            </button>
          </form>
        </div>
      </div>
    </header>
  )
}

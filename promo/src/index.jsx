import React from 'react'
import { registerRoot, Composition } from 'remotion'
import { Promo } from './Promo'
registerRoot(() => <Composition id="Promo" component={Promo} durationInFrames={1800} fps={30} width={1920} height={1080} />)

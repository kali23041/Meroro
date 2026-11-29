import React from 'react'
import { registerRoot, Composition } from 'remotion'
import { Promo, Thumb } from './Promo'
registerRoot(() => <><Composition id="Promo" component={Promo} durationInFrames={1800} fps={30} width={1920} height={1080} />
  <Composition id="ThumbYT" component={Thumb} durationInFrames={1} fps={30} width={1920} height={1080} defaultProps={{ v: false }} />
  <Composition id="ThumbV" component={Thumb} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ v: true }} /></>)

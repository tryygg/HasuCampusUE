// Indoor plan, outdoor compass and campus minimap use one tap target.
TSharedPtr<FRoomPlan> Plan;
TWeakPtr<SIndoorPlan> PlanView;
FSlateRoundedBoxBrush RoomFrame{FLinearColor::White,26.f};
FSlateRoundedBoxBrush CityDial{FLinearColor::White};
FSlateRoundedBoxBrush MiniShadow{FLinearColor(.002f,.023f,.014f,.14f)};
float North=0.f;

void ReadFloor()
{
    Plan.Reset();
    PlanView.Reset();
    if (!B.MapId.StartsWith(TEXT("L_room_")) || !Atlas) return;
    const Json *Plans=nullptr,*Spec=nullptr;
    if (!Atlas->TryGetObjectField(TEXT("rooms"),Plans) || !(*Plans)->TryGetObjectField(B.MapId,Spec)) return;
    auto& M=*(Plan=MakeShared<FRoomPlan>());
    M.Dorm=B.MapId==TEXT("L_room_dorm2f");
    M.Cells=B.MapId==TEXT("L_room_practice") || B.MapId==TEXT("L_room_clubearly");
    M.Face=TitleFace;
    M.Arrow=Icon(TEXT("arrow"));
    M.Dark=B.TimeOfDay==2;
    for (auto& Item:Entries(*Spec,TEXT("zones")))
    {
        const auto Obj=Item->AsObject();
        auto& Zone=M.Zones.AddDefaulted_GetRef();
        Zone.Key=Text(Obj,TEXT("key"));
        Zone.Caption=Tr(Text(Obj,TEXT("title")));
        Zone.Door=Text(Obj,TEXT("number"));
        Zone.Height=float(Value(Obj,TEXT("level")));
        const auto& C=Entries(Obj,TEXT("poly"));
        for (int32 I=0;I+1<C.Num();I+=2)
        {
            const FVector2f P(C[I]->AsNumber(),C[I+1]->AsNumber());
            Zone.Polygon.Add(P);
            Zone.Center+=P;
        }
        if (Zone.Polygon.Num()) Zone.Center/=float(Zone.Polygon.Num());
        for (auto& Id:Entries(Obj,TEXT("tri")))
            Zone.Triangles.Add(SlateIndex(Id->AsNumber()));
    }
    for (auto& Item:Entries(*Spec,TEXT("doors")))
    {
        const auto& D=Item->AsArray();
        if (D.Num()==3) M.Doors.Emplace(D[0]->AsNumber(),D[1]->AsNumber(),D[2]->AsNumber());
    }
}
void PrepareCompass()
{
    North=242.f;
    for (const auto& V:Entries(Atlas,TEXT("city")))
    {
        const auto Site=V->AsObject();
        if (B.Landing.StartsWith(TEXT("@")+Text(Site,TEXT("id"))+TEXT("/")))
        {
            North=Value(Site,TEXT("north"),242.);
            break;
        }
    }
    if (CityDial.GetResourceObject()) return;
    // Bake the four authored gradient stops and the 24 compass ticks once.
    constexpr int32 N=240;
    FImage Image(N,N,ERawImageFormat::BGRA8,EGammaSpace::sRGB);
    auto Pixels=Image.AsBGRA8();
    for (int32 Y=0;Y<N;Y++)
        for (int32 X=0;X<N;X++)
        {
            const float U=(Y+.5f)/N;
            const FVector2f P(X+.5f-N*.5f,Y+.5f-N*.5f);
            auto C=U<.525f ? FMath::Lerp(FLinearColor(FColor(174,207,207)),FLinearColor(FColor(230,217,172)),U/.525f)
                            : FMath::Lerp(FLinearColor(FColor(83,149,116)),FLinearColor(FColor(53,102,85)),(U-.525f)/.475f);
            const float Tick=FMath::Abs(FMath::Sin(12.f*FMath::Atan2(P.Y,P.X)));
            const float Edge=FMath::Clamp(P.Size()-104.f,0.f,1.f);
            C=FMath::Lerp(C,FLinearColor::White,.66f*Edge*FMath::Clamp((.17f-Tick)*9.f,0.f,1.f));
            Pixels[Y*N+X]=C.ToFColorSRGB();
        }
    if (auto* Texture=FImageUtils::CreateTexture2DFromImage(Image))
    {
        Artwork.Emplace(Texture);
        CityDial.SetResourceObject(Texture);
        CityDial.ImageType=ESlateBrushImageType::FullColor;
    }
}
TSharedRef<SWidget> PositionDisplay()
{
    LastYaw=1.e8;
    LastXYZ=FVector(1.e8);
    ReadFloor();
    if (Plan)
    {
        auto View=SNew(SIndoorPlan).Model(Plan);
        PlanView=View;
        return Tap(SNew(SBox).WidthOverride(Plan->Cells?130.f:236.f).HeightOverride(Plan->Cells?130.f:254.f)
            [SNew(SBorder).BorderImage(&RoomFrame).Padding(8)[View]],[this](){ Open(TEXT("地图")); },TEXT("传送   T"));
    }
    const bool City=OnVisit();
    if (City) PrepareCompass();
    else North=0;
    auto Crop=SNew(SOverlay);
    Crop->AddSlot()[SAssignNew(MapCrop,SImage).Image(City?&CityDial:&Miniature)];
    if (City)
    {
        auto Letter=Type(TEXT("N"),14,FLinearColor::White,true);
        Letter->SetShadowColorAndOpacity(FLinearColor(.0f,.035f,.02f,.56f));
        Letter->SetShadowOffset(FVector2D(0,1));
        Crop->AddSlot().HAlign(HAlign_Center).VAlign(VAlign_Top).Padding(0,3,0,0)[Letter];
    }
    Crop->AddSlot().HAlign(HAlign_Center).VAlign(VAlign_Center)
        [SNew(SBox).WidthOverride(44).HeightOverride(44)
            [SAssignNew(HeadingArrow,SImage).Image(Icon(TEXT("arrow"))).RenderTransformPivot(FVector2D(.5,.5))]];
    auto Circle=SNew(SOverlay)
        +SOverlay::Slot().Padding(-2,3,-2,-5)[SNew(SImage).Image(&MiniShadow)]
        +SOverlay::Slot()[SNew(SBorder).BorderImage(&Ring).Padding(5)[Crop]];
    return Lift(Tap(SNew(SBox).WidthOverride(130).HeightOverride(130)[Circle],
        [this](){ Open(TEXT("地图")); },TEXT("传送   T")));
}
void UpdateMini()
{
    TickEase();
    if (!B.Player.IsValid() || !B.Walker.IsValid()) return;
    if (Plan)
    {
        if (auto W=PlanView.Pin())
        {
            const auto P=B.Walker->GetCharacterMovement()->GetActorFeetLocation()*.01;
            const auto Angle=B.Player->GetControlRotation().Yaw+90.;
            if (!P.Equals(LastXYZ,.03) || FMath::Abs(Angle-LastYaw)>.1)
            {
                LastXYZ=P;
                LastYaw=Angle;
                Plan->Move(FVector3f(P),FMath::DegreesToRadians(Angle));
                W->Invalidate(EInvalidateWidgetReason::Paint);
            }
        }
        return;
    }
    if (!MapCrop || !HeadingArrow) return;
    const auto Here=(B.Lens.IsValid()?B.FlightPos:B.Walker->GetActorLocation())*.01;
    if (!OnVisit() && !Here.Equals(LastXYZ,.03))
    {
        LastXYZ=Here;
        const FVector2f Start(FMath::Clamp((Here.X+430.-52.)/830.,0.,1.-104./830.),
                              FMath::Clamp((Here.Y+210.-52.)/528.2,0.,1.-104./528.2));
        Miniature.SetUVRegion(FBox2f(Start,Start+FVector2f(104.f/830.f,104.f/528.2f)));
        MapCrop->Invalidate(EInvalidateWidgetReason::Paint);
    }
    const double Angle=(B.Lens.IsValid()?B.FlightRot.Yaw:B.Player->GetControlRotation().Yaw)+90.+North;
    if (FMath::Abs(Angle-LastYaw)>.05)
    {
        LastYaw=Angle;
        HeadingArrow->SetRenderTransform(
            TOptional<FSlateRenderTransform>(FSlateRenderTransform(FQuat2D(float(FMath::DegreesToRadians(Angle))))));
    }
}

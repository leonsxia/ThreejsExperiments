#!/bin/bash
read -p "type: " type
read -p "flipY: " flip

if [ "$flip" == "true" ]; then
    flipY=true
else
    flipY=false
fi

echo "flipY: $flipY"
if [ "$type" == "uastc" ]; then
    echo $type    
else
    echo "others"
fi

read -p "Press Enter to continue..."
exit

chmod +x test.sh